import os
import requests
import zipfile
from tqdm import tqdm

DATA_URL = "https://openi.nlm.nih.gov/imgs/collections/NLM-MontgomeryCXRSet.zip"
ZIP_PATH = "MontgomerySet.zip"
EXTRACT_PATH = "data/montgomery"

def download_data():
    if not os.path.exists(ZIP_PATH):
        print(f"Downloading dataset from {DATA_URL}...")
        response = requests.get(DATA_URL, stream=True)
        total_size = int(response.headers.get('content-length', 0))
        
        with open(ZIP_PATH, 'wb') as f:
            for data in tqdm(response.iter_content(chunk_size=1024), total=total_size//1024, unit='KB'):
                f.write(data)
        print("Download complete.")
    else:
        print("Dataset zip already exists.")

def extract_data():
    if not os.path.exists(EXTRACT_PATH):
        print(f"Extracting dataset to {EXTRACT_PATH}...")
        with zipfile.ZipFile(ZIP_PATH, 'r') as zip_ref:
            zip_ref.extractall(EXTRACT_PATH)
        print("Extraction complete.")
    else:
        print("Dataset already extracted.")

def organize_data():
    # The Montgomery set has images in 'CXR_png' and clinical info in 'ClinicalReadings'
    # Filenames ending in '0.png' are Normal, '1.png' are TB (usually, need to verify)
    # Actually, Montgomery filenames: MCUCXR_0001_0.png (Normal), MCUCXR_0006_1.png (TB)
    
    # In the NLM-MontgomeryCXRSet.zip, the structure might be different
    # Usually: MontgomerySet/CXR_png/
    # We will search for CXR_png recursively if needed
    
    source_dir = ""
    for root, dirs, files in os.walk(EXTRACT_PATH):
        if "CXR_png" in dirs:
            source_dir = os.path.join(root, "CXR_png")
            break
            
    if not source_dir:
        print(f"Error: CXR_png directory not found in {EXTRACT_PATH}.")
        return

    train_root = "data/train"
    os.makedirs(os.path.join(train_root, "Normal"), exist_ok=True)
    os.makedirs(os.path.join(train_root, "Tuberculosis"), exist_ok=True)

    files = os.listdir(source_dir)
    count_n = 0
    count_t = 0
    
    for f in files:
        if f.endswith(".png"):
            # MCUCXR_XXXX_0.png is Normal, MCUCXR_XXXX_1.png is TB
            label_code = f.split("_")[-1].split(".")[0]
            if label_code == "0":
                target = os.path.join(train_root, "Normal", f)
                count_n += 1
            else:
                target = os.path.join(train_root, "Tuberculosis", f)
                count_t += 1
            
            import shutil
            shutil.copy(os.path.join(source_dir, f), target)
            
    print(f"Data organized: {count_n} Normal images, {count_t} Tuberculosis images.")

if __name__ == "__main__":
    try:
        download_data()
        extract_data()
        organize_data()
    except Exception as e:
        print(f"Error during data acquisition: {e}")
