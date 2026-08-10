import { useState, useEffect, useMemo } from 'react';
import './App.css';

function App() {
  const [dataPayload, setDataPayload] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [fetchTime, setFetchTime] = useState(null);
  const [payloadSize, setPayloadSize] = useState(0);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  const fetchHeavyData = async () => {
    setLoading(true);
    setError(null);
    const startTime = performance.now();

    try {
      const response = await fetch(`${API_BASE_URL}/api/heavy-data`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const rawText = await response.text();
      const endTime = performance.now();
      
      const sizeInMB = (new Blob([rawText]).size / (1024 * 1024)).toFixed(2);
      const parsedData = JSON.parse(rawText);

      setPayloadSize(sizeInMB);
      setFetchTime((endTime - startTime).toFixed(0));
      setDataPayload(parsedData);
    } catch (err) {
      console.error("Failed to fetch heavy data:", err);
      setError(err.message || 'Failed to connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeavyData();
  }, []);

  const categories = useMemo(() => {
    if (!dataPayload?.data) return ['All'];
    const set = new Set(dataPayload.data.map(item => item.category));
    return ['All', ...Array.from(set)];
  }, [dataPayload]);

  const filteredData = useMemo(() => {
    if (!dataPayload?.data) return [];
    return dataPayload.data.filter(item => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.location.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [dataPayload, searchTerm, selectedCategory]);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.badge}>ENV Target: {API_BASE_URL}</div>
        <h1 style={styles.title}>⚡ Data Stream Dashboard</h1>
        <p style={styles.subtitle}>Fetching and rendering heavy real-time system metrics dataset from Node.js backend</p>
      </header>

      <section style={styles.statsBar}>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Total Records</span>
          <span style={styles.statValue}>{dataPayload?.totalRecords ? dataPayload.totalRecords.toLocaleString() : 0}</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Payload Size</span>
          <span style={styles.statValue}>{payloadSize ? `${payloadSize} MB` : '--'}</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Transfer Latency</span>
          <span style={styles.statValue}>{fetchTime ? `${fetchTime} ms` : '--'}</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Global Health</span>
          <span style={styles.statValue}>{dataPayload?.summaryStats?.globalHealthScore ?? '--'}%</span>
        </div>
      </section>

      <div style={styles.actionsBar}>
        <input
          type="text"
          placeholder="Filter by ID, Title, or Region..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.input}
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={styles.select}
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <button onClick={fetchHeavyData} disabled={loading} style={styles.button}>
          {loading ? 'Fetching Payload...' : '🔄 Refetch Heavy Data'}
        </button>
      </div>

      {error && (
        <div style={styles.errorBanner}>
          ⚠️ Error: {error}. Make sure the backend server is running on {API_BASE_URL}.
        </div>
      )}

      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>Processing & Parsing Heavy JSON Payload...</p>
        </div>
      ) : (
        <main style={styles.tableContainer}>
          <div style={styles.tableHeader}>
            <span>Showing {filteredData.length.toLocaleString()} matching items</span>
          </div>
          <div style={{ overflowX: 'auto', maxHeight: '550px' }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Record ID</th>
                  <th style={styles.th}>System Log</th>
                  <th style={styles.th}>Category</th>
                  <th style={styles.th}>Location</th>
                  <th style={styles.th}>CPU</th>
                  <th style={styles.th}>Memory</th>
                  <th style={styles.th}>Throughput</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.slice(0, 200).map((row) => (
                  <tr key={row.id} style={styles.tr}>
                    <td style={styles.tdCode}>{row.id}</td>
                    <td style={styles.td}>{row.title}</td>
                    <td style={styles.td}><span style={styles.tag}>{row.category}</span></td>
                    <td style={styles.td}>{row.location}</td>
                    <td style={styles.td}>{row.cpuUsage}</td>
                    <td style={styles.td}>{row.memoryUsage}</td>
                    <td style={styles.td}>{row.throughput}</td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.statusBadge,
                        backgroundColor: row.status === 'Active' ? '#10B98122' : '#F59E0B22',
                        color: row.status === 'Active' ? '#10B981' : '#F59E0B',
                        borderColor: row.status === 'Active' ? '#10B98155' : '#F59E0B55'
                      }}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredData.length > 200 && (
              <div style={styles.footerNote}>
                ⚡ Displaying top 200 results of {filteredData.length.toLocaleString()} records for optimal browser performance.
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    padding: '2rem',
    boxSizing: 'border-box'
  },
  header: {
    marginBottom: '2rem',
    textAlign: 'center'
  },
  badge: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '9999px',
    backgroundColor: '#3b82f622',
    color: '#60a5fa',
    border: '1px solid #3b82f644',
    fontSize: '0.85rem',
    fontWeight: '600',
    marginBottom: '1rem'
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: '800',
    margin: '0 0 0.5rem 0',
    background: 'linear-gradient(to right, #60a5fa, #a855f7)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: '1.05rem',
    margin: 0
  },
  statsBar: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '2rem'
  },
  statCard: {
    backgroundColor: '#1e293b',
    padding: '1.25rem',
    borderRadius: '12px',
    border: '1px solid #334155',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem'
  },
  statLabel: {
    color: '#94a3b8',
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  statValue: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#f1f5f9'
  },
  actionsBar: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1.5rem',
    flexWrap: 'wrap'
  },
  input: {
    flex: '1',
    minWidth: '240px',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    color: '#fff',
    outline: 'none',
    fontSize: '0.95rem'
  },
  select: {
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    color: '#fff',
    outline: 'none',
    fontSize: '0.95rem'
  },
  button: {
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    backgroundColor: '#3b82f6',
    color: '#fff',
    border: 'none',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background 0.2s ease',
    fontSize: '0.95rem'
  },
  errorBanner: {
    padding: '1rem',
    backgroundColor: '#ef444422',
    border: '1px solid #ef444466',
    color: '#fca5a5',
    borderRadius: '8px',
    marginBottom: '1.5rem'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem',
    color: '#94a3b8'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #334155',
    borderTopColor: '#3b82f6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '1rem'
  },
  tableContainer: {
    backgroundColor: '#1e293b',
    borderRadius: '12px',
    border: '1px solid #334155',
    overflow: 'hidden'
  },
  tableHeader: {
    padding: '1rem 1.5rem',
    borderBottom: '1px solid #334155',
    color: '#94a3b8',
    fontSize: '0.9rem',
    fontWeight: '500'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left'
  },
  th: {
    padding: '0.85rem 1.25rem',
    backgroundColor: '#0f172a80',
    color: '#cbd5e1',
    fontSize: '0.85rem',
    fontWeight: '600',
    borderBottom: '1px solid #334155'
  },
  tr: {
    borderBottom: '1px solid #334155'
  },
  td: {
    padding: '0.85rem 1.25rem',
    fontSize: '0.9rem',
    color: '#cbd5e1'
  },
  tdCode: {
    padding: '0.85rem 1.25rem',
    fontSize: '0.85rem',
    fontFamily: 'monospace',
    color: '#38bdf8'
  },
  tag: {
    backgroundColor: '#334155',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.8rem',
    color: '#e2e8f0'
  },
  statusBadge: {
    padding: '3px 10px',
    borderRadius: '9999px',
    fontSize: '0.8rem',
    fontWeight: '600',
    border: '1px solid'
  },
  footerNote: {
    padding: '0.75rem 1.5rem',
    textAlign: 'center',
    color: '#64748b',
    fontSize: '0.85rem',
    borderTop: '1px solid #334155'
  }
};

export default App;
