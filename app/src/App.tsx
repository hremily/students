import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import UserPage from "./pages/userPage.tsx";
import SubjectsPage from "./pages/subjectPage.tsx";

function App() {
    return (
        <BrowserRouter>
            <div style={{ padding: '20px', fontFamily: 'sans-serif', backgroundColor: '#fafafa', minHeight: '100vh' }}>
                <nav style={{
                    marginBottom: '30px',
                    padding: '15px 25px',
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0,03)',
                    display: 'inline-flex',
                    gap: '20px'
                }}>
                    <Link to="/users" style={{
                        textDecoration: 'none',
                        color: '#8e9aaf',
                        fontWeight: '500',
                        fontSize: '16px',
                        transition: 'color 0.3s ease'
                    }}
                          onMouseEnter={(e) => (e.target as HTMLElement).style.color = '#ef959d'}
                          onMouseLeave={(e) => (e.target as HTMLElement).style.color = '#8e9aaf'}
                    >
                        Users
                    </Link>

                    <Link to="/subjects" style={{
                        textDecoration: 'none',
                        color: '#8e9aaf',
                        fontWeight: '500',
                        fontSize: '16px',
                        transition: 'color 0.3s ease'
                    }}
                          onMouseEnter={(e) => (e.target as HTMLElement).style.color = '#ef959d'}
                          onMouseLeave={(e) => (e.target as HTMLElement).style.color = '#8e9aaf'}
                    >
                        Subjects
                    </Link>
                </nav>

                <div style={{ padding: '10px' }}>
                    <Routes>
                        <Route path="/users" element={<UserPage />} />
                        <Route path="/subjects" element={<SubjectsPage />} />
                    </Routes>
                </div>
            </div>
        </BrowserRouter>
    );
}

export default App;