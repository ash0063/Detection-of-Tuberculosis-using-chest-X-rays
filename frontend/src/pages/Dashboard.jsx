import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Activity, Clock, ShieldCheck, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ total: 0, positive: 0, negative: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/predict/history', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setHistory(response.data);
        
        const pos = response.data.filter(item => item.result === 'TB Detected').length;
        setStats({
          total: response.data.length,
          positive: pos,
          negative: response.data.length - pos
        });
      } catch (err) {
        console.error('Error fetching history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="animate-fade-in">
      <h1 className="section-title">Health Overview</h1>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '1.5rem', 
        marginBottom: '2.5rem' 
      }}>
        <StatCard title="Total Predictions" value={stats.total} icon={<Activity color="var(--primary)" />} />
        <StatCard title="Normal Cases" value={stats.negative} icon={<ShieldCheck color="var(--success)" />} />
        <StatCard title="TB Detected" value={stats.positive} icon={<AlertCircle color="var(--danger)" />} />
      </div>

      <div className="glass-card">
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Recent Predictions</h2>
        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading history...</p>
        ) : history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No recent activity to show.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)' }}>
                  <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '500' }}>Image</th>
                  <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '500' }}>Date</th>
                  <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '500' }}>Result</th>
                  <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: '500' }}>Confidence</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 5).map((item) => (
                  <tr key={item._id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                    <td style={{ padding: '1rem' }}>
                      <img src={item.imageUrl} alt="X-ray" style={{ width: '50px', height: '50px', borderRadius: '0.5rem', objectFit: 'cover' }} />
                    </td>
                    <td style={{ padding: '1rem' }}>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        color: item.result === 'TB Detected' ? 'var(--danger)' : 'var(--success)',
                        fontWeight: '600'
                      }}>
                        {item.result}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>{item.confidence}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon }) => (
  <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
    <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '1rem', borderRadius: '1rem' }}>
      {icon}
    </div>
    <div>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{title}</p>
      <h3 style={{ fontSize: '1.75rem', fontWeight: '700' }}>{value}</h3>
    </div>
  </div>
);

export default Dashboard;
