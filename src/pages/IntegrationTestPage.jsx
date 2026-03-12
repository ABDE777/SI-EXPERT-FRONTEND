import { useState, useEffect } from 'react';
import { missionsAPI, photosAPI, devisAPI, notesAPI, usersAPI } from '@/api';

/**
 * COMPREHENSIVE INTEGRATION TEST COMPONENT
 * Tests complete data flow: Frontend → Backend → Database → Frontend
 */
export default function IntegrationTestPage() {
    const [tests, setTests] = useState([]);
    const [currentTest, setCurrentTest] = useState(null);
    const [isRunning, setIsRunning] = useState(false);
    const [results, setResults] = useState({
        passed: 0,
        failed: 0,
        total: 0
    });

    // Test definitions
    const testSuite = [
        {
            name: '📊 Dashboard Data Flow',
            tests: [
                {
                    id: 'dashboard-corbeilles',
                    name: 'Fetch Dashboard Corbeilles',
                    run: async () => {
                        const response = await missionsAPI.getCorbeilles();
                        if (!response.data) throw new Error('No data received');
                        if (typeof response.data.nouvelles === 'undefined') throw new Error('Missing nouvelles');
                        if (typeof response.data.acceptees === 'undefined') throw new Error('Missing acceptees');
                        return `Dashboard: ${response.data.nouvelles} nouvelles, ${response.data.acceptees} acceptées`;
                    }
                },
                {
                    id: 'missions-list',
                    name: 'Fetch Missions List',
                    run: async () => {
                        const response = await missionsAPI.getMissions();
                        if (!Array.isArray(response.data)) throw new Error('Data is not an array');
                        if (response.data.length === 0) throw new Error('No missions found');
                        const mission = response.data[0];
                        if (!mission.referenceSinistre) throw new Error('Invalid mission structure');
                        return `${response.data.length} missions retrieved`;
                    }
                }
            ]
        },
        {
            name: '👤 User Management (Admin)',
            tests: [
                {
                    id: 'users-list',
                    name: 'Fetch All Users',
                    run: async () => {
                        const response = await usersAPI.getAllUsers();
                        if (!Array.isArray(response.data)) throw new Error('Data is not an array');
                        if (response.data.length === 0) throw new Error('No users found');
                        const user = response.data[0];
                        if (!user.email || !user.role) throw new Error('Invalid user structure');
                        return `${response.data.length} users retrieved`;
                    }
                },
                {
                    id: 'user-stats',
                    name: 'Fetch User Statistics',
                    run: async () => {
                        const response = await usersAPI.getStats();
                        const stats = response.data;
                        if (!stats.total) throw new Error('Missing total count');
                        if (!stats.experts) throw new Error('Missing experts count');
                        return `Total: ${stats.total}, Experts: ${stats.experts}, Gestionnaires: ${stats.gestionnaires}`;
                    }
                },
                {
                    id: 'create-user',
                    name: 'Create New User',
                    run: async () => {
                        const newUser = {
                            email: `test.${Date.now()}@test.com`,
                            password: 'password123',
                            nom: 'Test',
                            prenom: 'User',
                            telephone: '0699999999',
                            role: 'expert'
                        };
                        const response = await usersAPI.create(newUser);
                        if (!response.data.id) throw new Error('User ID not created');
                        if (response.data.email !== newUser.email) throw new Error('Email mismatch');
                        return `User created: ${response.data.email} (ID: ${response.data.id})`;
                    }
                }
            ]
        },
        {
            name: '📋 Mission Operations',
            tests: [
                {
                    id: 'mission-detail',
                    name: 'Fetch Mission Details',
                    run: async () => {
                        const response = await missionsAPI.getMission(1);
                        const mission = response.data;
                        if (!mission.id) throw new Error('Missing mission ID');
                        if (!mission.referenceSinistre) throw new Error('Missing reference');
                        return `Mission: ${mission.referenceSinistre} - ${mission.statut}`;
                    }
                },
                {
                    id: 'accept-mission',
                    name: 'Accept Mission',
                    run: async () => {
                        const response = await missionsAPI.accepter(1);
                        const mission = response.data;
                        if (mission.statut !== 'ACCEPTEE') throw new Error('Status not updated to ACCEPTEE');
                        return `Mission accepted: ${mission.referenceSinistre}`;
                    }
                }
            ]
        },
        {
            name: '📸 Photo Management',
            tests: [
                {
                    id: 'photos-list',
                    name: 'Fetch Photos by Mission',
                    run: async () => {
                        const response = await photosAPI.getPhotos(1);
                        if (!Array.isArray(response.data)) throw new Error('Data is not an array');
                        return `${response.data.length} photos retrieved`;
                    }
                },
                {
                    id: 'photo-upload',
                    name: 'Upload Test Photo',
                    run: async () => {
                        // Create a test image
                        const canvas = document.createElement('canvas');
                        canvas.width = 100;
                        canvas.height = 100;
                        const ctx = canvas.getContext('2d');
                        ctx.fillStyle = '#FF0000';
                        ctx.fillRect(0, 0, 100, 100);

                        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
                        const file = new File([blob], 'test-photo.png', { type: 'image/png' });

                        const formData = new FormData();
                        formData.append('file', file);
                        formData.append('etape', 'AVANT_EXPERTISE');
                        formData.append('categorie', 'PHOTO');

                        const response = await photosAPI.upload(1, formData);
                        if (!response.data.id) throw new Error('Photo ID not created');
                        return `Photo uploaded: ${response.data.fichierPath}`;
                    }
                }
            ]
        },
        {
            name: '💰 Devis Operations',
            tests: [
                {
                    id: 'devis-list',
                    name: 'Fetch Devis List',
                    run: async () => {
                        const response = await devisAPI.getDevisByMission(1);
                        if (!Array.isArray(response.data)) throw new Error('Data is not an array');
                        return `${response.data.length} devis retrieved`;
                    }
                },
                {
                    id: 'create-devis',
                    name: 'Create New Devis',
                    run: async () => {
                        const newDevis = {
                            montantHT: 1500.00,
                            tva: 300.00,
                            montantTTC: 1800.00,
                            statut: 'BROUILLON'
                        };
                        const response = await devisAPI.createDevis(1, newDevis);
                        if (!response.data.id) throw new Error('Devis ID not created');
                        if (Math.abs(response.data.montantHT - newDevis.montantHT) > 0.01) {
                            throw new Error('Montant HT mismatch');
                        }
                        return `Devis created: ${response.data.montantTTC}€ TTC`;
                    }
                }
            ]
        },
        {
            name: '📝 Notes d\'Honoraires',
            tests: [
                {
                    id: 'notes-list',
                    name: 'Fetch Notes Honoraires',
                    run: async () => {
                        const response = await notesAPI.getByMission(1);
                        if (!response.data) throw new Error('No data received');
                        return `Note retrieved: ${response.data.reference}`;
                    }
                },
                {
                    id: 'create-note',
                    name: 'Create Note Honoraire',
                    run: async () => {
                        const response = await notesAPI.create(1);
                        if (!response.data.id) throw new Error('Note ID not created');
                        return `Note created: ${response.data.reference} - ${response.data.montant}€`;
                    }
                }
            ]
        }
    ];

    // Run single test
    const runTest = async (test) => {
        try {
            setCurrentTest(test.name);
            const result = await test.run();

            setTests(prev => [...prev, {
                name: test.name,
                status: 'passed',
                message: result,
                timestamp: new Date().toLocaleTimeString()
            }]);

            setResults(prev => ({
                ...prev,
                passed: prev.passed + 1,
                total: prev.total + 1
            }));
        } catch (error) {
            setTests(prev => [...prev, {
                name: test.name,
                status: 'failed',
                message: error.message,
                timestamp: new Date().toLocaleTimeString()
            }]);

            setResults(prev => ({
                ...prev,
                failed: prev.failed + 1,
                total: prev.total + 1
            }));
        }
    };

    // Run all tests
    const runAllTests = async () => {
        setIsRunning(true);
        setTests([]);
        setResults({ passed: 0, failed: 0, total: 0 });

        for (const suite of testSuite) {
            for (const test of suite.tests) {
                await runTest(test);
                // Small delay between tests
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }

        setIsRunning(false);
    };

    // Run specific suite
    const runSuite = async (suite) => {
        setIsRunning(true);

        for (const test of suite.tests) {
            await runTest(test);
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        setIsRunning(false);
    };

    return (
        <div className="integration-test-page" style={{ padding: '20px' }}>
            <h1>🧪 Comprehensive Integration Tests</h1>
            <p style={{ marginBottom: '20px', color: '#666' }}>
                Complete data flow validation: Frontend → Backend → Database → Frontend
            </p>

            {/* Control Panel */}
            <div style={{
                background: '#f5f5f5',
                padding: '20px',
                borderRadius: '8px',
                marginBottom: '20px'
            }}>
                <button
                    onClick={runAllTests}
                    disabled={isRunning}
                    style={{
                        padding: '12px 24px',
                        fontSize: '16px',
                        background: isRunning ? '#ccc' : '#2563eb',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: isRunning ? 'not-allowed' : 'pointer',
                        marginRight: '10px'
                    }}
                >
                    {isRunning ? '⏳ Running Tests...' : '▶️ Run All Tests'}
                </button>

                <div style={{ marginTop: '15px' }}>
                    <strong>Results:</strong>{' '}
                    <span style={{ color: 'green' }}>✅ {results.passed} passed</span> |{' '}
                    <span style={{ color: 'red' }}>❌ {results.failed} failed</span> |{' '}
                    <strong>Total: {results.total}</strong>
                </div>
            </div>

            {/* Test Suites */}
            {testSuite.map((suite, idx) => (
                <div key={idx} style={{
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    marginBottom: '20px',
                    overflow: 'hidden'
                }}>
                    <div
                        style={{
                            background: '#2563eb',
                            color: 'white',
                            padding: '12px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}
                    >
                        <h3 style={{ margin: 0 }}>{suite.name}</h3>
                        <button
                            onClick={() => runSuite(suite)}
                            disabled={isRunning}
                            style={{
                                padding: '6px 12px',
                                background: isRunning ? '#ccc' : '#10b981',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: isRunning ? 'not-allowed' : 'pointer'
                            }}
                        >
                            ▶️ Run Suite
                        </button>
                    </div>

                    <div style={{ padding: '12px' }}>
                        {suite.tests.map((test, testIdx) => (
                            <div key={testIdx} style={{
                                padding: '10px',
                                borderBottom: testIdx < suite.tests.length - 1 ? '1px solid #eee' : 'none'
                            }}>
                                <strong>{test.name}</strong>
                                <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                                    ID: {test.id}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}

            {/* Test Results */}
            {tests.length > 0 && (
                <div style={{
                    background: '#f9f9f9',
                    padding: '20px',
                    borderRadius: '8px',
                    marginTop: '20px'
                }}>
                    <h2>📊 Test Results</h2>
                    <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                        {tests.map((test, idx) => (
                            <div key={idx} style={{
                                padding: '12px',
                                marginBottom: '10px',
                                borderRadius: '4px',
                                background: test.status === 'passed' ? '#d1fae5' : '#fee2e2',
                                borderLeft: `4px solid ${test.status === 'passed' ? '#10b981' : '#ef4444'}`
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <strong>{test.name}</strong>
                                    <span style={{ fontSize: '12px', color: '#666' }}>{test.timestamp}</span>
                                </div>
                                <div style={{ marginTop: '8px', fontSize: '14px' }}>
                                    {test.status === 'passed' ? '✅ ' : '❌ '}
                                    {test.message}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Database Verification Guide */}
            <div style={{
                background: '#fffbeb',
                padding: '20px',
                borderRadius: '8px',
                marginTop: '20px',
                border: '1px solid #fcd34d'
            }}>
                <h3>📋 Database Verification</h3>
                <p>After running tests, verify data in database:</p>
                <pre style={{
                    background: '#f5f5f5',
                    padding: '15px',
                    borderRadius: '4px',
                    overflowX: 'auto',
                    fontSize: '12px'
                }}>
                    {`-- Check inserted data
SELECT 'USERS' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'MISSIONS', COUNT(*) FROM mission
UNION ALL
SELECT 'PHOTOS', COUNT(*) FROM photo
UNION ALL
SELECT 'DEVIS', COUNT(*) FROM devis
UNION ALL
SELECT 'NOTES_HONORAIRES', COUNT(*) FROM note_honoraire;

-- Verify latest records
SELECT * FROM users ORDER BY id DESC LIMIT 5;
SELECT * FROM mission ORDER BY id DESC LIMIT 5;`}
                </pre>
            </div>
        </div>
    );
}
