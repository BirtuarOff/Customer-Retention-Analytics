
import { useEffect, useState } from 'react';

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    CartesianGrid,
} from 'recharts';

import {
    Activity,
    Users,
    ShieldCheck,
    UploadCloud,
    FileText,
    LayoutDashboard,
    Search,
    Bell,
    ArrowUpRight,
    LogOut,
    Sparkles,
    CheckCircle2,
} from 'lucide-react';

// API configuration
const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

// Type definitions
type User = {
    email: string;
    full_name: string;
    role: string;
};

type Customer = {
    id: number;
    external_id: string;
    tenure: number;
    contract: string;
    monthly_charges: number;
    churn: boolean;
};

// Demo chart data
const demo = [
    { month: 'Jan', retention: 91, churn: 9 },
    { month: 'Feb', retention: 92, churn: 8 },
    { month: 'Mar', retention: 90, churn: 10 },
    { month: 'Apr', retention: 93, churn: 7 },
    { month: 'May', retention: 92, churn: 8 },
    { month: 'Jun', retention: 95, churn: 5 },
    { month: 'Jul', retention: 94, churn: 6 },
    { month: 'Aug', retention: 96, churn: 4 },
    { month: 'Sep', retention: 94, churn: 6 },
    { month: 'Oct', retention: 97, churn: 3 },
    { month: 'Nov', retention: 96, churn: 4 },
    { month: 'Dec', retention: 97, churn: 3 },
];

// Main application
export default function App() {
    // Authentication states
    const [user, setUser] = useState<User | null>(
        JSON.parse(localStorage.getItem('user') || 'null')
    );

    const [token, setToken] = useState(
        localStorage.getItem('token') || ''
    );

    // Navigation and form states
    const [page, setPage] = useState('Overview');
    const [email, setEmail] = useState('admin@retention.local');
    const [password, setPassword] = useState('Admin123!');

    // Analytics states
    const [stats, setStats] = useState<any>({
        total_customers: 7043,
        churned_customers: 1869,
        retention_rate: 73.5,
        churn_rate: 26.5,
        monthly_revenue: 456120,
        avg_tenure: 32.4,
    });

    const [customers, setCustomers] = useState<Customer[]>([]);
    const [q, setQ] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [toast, setToast] = useState('');

    // API authorization headers
    const headers = {
        Authorization: 'Bearer ' + token,
    };

    // Notification handler
    const notify = (s: string) => {
        setToast(s);
        setTimeout(() => setToast(''), 3000);
    };

    // Load dashboard data
    useEffect(() => {
        if (token) {
            fetch(API + '/api/analytics/overview', { headers })
                .then(r => (r.ok ? r.json() : null))
                .then(x => x && setStats(x))
                .catch(() => { });

            fetch(API + '/api/customers?limit=100', { headers })
                .then(r => (r.ok ? r.json() : null))
                .then(x => x && setCustomers(x.items))
                .catch(() => { });
        }
    }, [token]);

    // User authentication
    async function signIn(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        try {
            const r = await fetch(API + '/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const d = await r.json();

            if (!r.ok) {
                const errorMessage =
                    typeof d.detail === 'string'
                        ? d.detail
                        : JSON.stringify(d.detail, null, 2);

                throw new Error(errorMessage || 'Login failed');
            }

            setToken(d.access_token);
            setUser(d.user);

            localStorage.setItem('token', d.access_token);
            localStorage.setItem('user', JSON.stringify(d.user));
        } catch (x) {
            alert(
                x instanceof Error
                    ? x.message
                    : JSON.stringify(x)
            );
        }
    }

    // Upload customer CSV file
    async function upload() {
        if (!file) return;

        const f = new FormData();
        f.append('file', file);

        const r = await fetch(API + '/api/uploads', {
            method: 'POST',
            headers,
            body: f,
        });

        const d = await r.json();

        if (!r.ok) {
            notify(d.detail || 'Upload failed');
            return;
        }

        notify('Imported ' + d.rows_imported + ' records');

        const s = await fetch(API + '/api/analytics/overview', {
            headers,
        }).then(x => x.json());

        setStats(s);

        const c = await fetch(API + '/api/customers?limit=100', {
            headers,
        }).then(x => x.json());

        setCustomers(c.items);
    }

    // User logout
    function logout() {
        localStorage.clear();
        setToken('');
        setUser(null);
    }

    // Login screen
    if (!user) {
        return (
            <div className="login">
                <div className="login-card">
                    <div className="logo">
                        <Activity /> RETAINLY
                    </div>

                    <div className="tag">
                        CUSTOMER INTELLIGENCE PLATFORM
                    </div>

                    <h1>
                        Turn customer signals into{' '}
                        <em>lasting relationships.</em>
                    </h1>

                    <p>
                        Understand churn, uncover patterns and make
                        every customer count.
                    </p>

                    <form onSubmit={signIn}>
                        <label>Email address</label>
                        <input
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                        />

                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                        />

                        <button className="primary">
                            Sign in to workspace
                            <ArrowUpRight size={17} />
                        </button>
                    </form>

                    <div className="hint">
                        <ShieldCheck />
                        Demo: admin@retentionanalytics.com / Admin123!
                    </div>
                </div>
            </div>
        );
    }

    // Main dashboard
    return (
        <div className="app">
            {/* Sidebar */}
            <aside>
                <div className="logo">
                    <Activity /> RETAINLY
                </div>

                <div className="workspace">
                    ◈　 Northstar Telecom
                    <small>Growth workspace</small>
                </div>

                <small className="section">WORKSPACE</small>

                {[
                    { n: 'Overview', i: LayoutDashboard },
                    { n: 'Customers', i: Users },
                    { n: 'Data upload', i: UploadCloud },
                    { n: 'Churn analysis', i: Activity },
                    { n: 'Reports', i: FileText },
                ].map(x => (
                    <button
                        key={x.n}
                        className={page === x.n ? 'selected' : ''}
                        onClick={() => setPage(x.n)}
                    >
                        <x.i size={18} />
                        {x.n}
                    </button>
                ))}

                <div className="side-bottom">
                    <div className="tip">
                        <Sparkles />
                        <b>Unlock more insights</b>
                        <p>
                            Explore customer patterns and improve
                            retention.
                        </p>
                    </div>

                    <button onClick={logout}>
                        <LogOut size={17} />
                        Sign out
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main>
                <header>
                    <span>
                        Workspace　/　<b>{page}</b>
                    </span>

                    <div>
                        <Search size={17} />

                        <input
                            placeholder="Search customers"
                            value={q}
                            onChange={e => setQ(e.target.value)}
                        />

                        <Bell size={18} />

                        <span className="userdot">
                            {user.full_name[0]}
                        </span>
                    </div>
                </header>

                <section className="body">
                    {/* Page heading */}
                    <div className="heading">
                        <div>
                            <small>
                                ● LIVE WORKSPACE　•　LAST 30 DAYS
                            </small>

                            <h1>
                                {page === 'Overview'
                                    ? 'Customer overview'
                                    : page}
                            </h1>

                            <p>
                                Here’s what’s happening with your
                                customers today.
                            </p>
                        </div>

                        <button
                            className="primary"
                            onClick={() => setPage('Data upload')}
                        >
                            ＋ Import data
                        </button>
                    </div>

                    {/* Overview page */}
                    {page === 'Overview' && (
                        <>
                            {/* Statistics cards */}
                            <div className="stats">
                                {[
                                    [
                                        'Total customers',
                                        stats.total_customers?.toLocaleString(),
                                        Users,
                                    ],
                                    [
                                        'Retention rate',
                                        stats.retention_rate + '%',
                                        ShieldCheck,
                                    ],
                                    [
                                        'Churn rate',
                                        stats.churn_rate + '%',
                                        Activity,
                                    ],
                                    [
                                        'Monthly revenue',
                                        '$' +
                                        Number(
                                            stats.monthly_revenue
                                        ).toLocaleString(),
                                        ArrowUpRight,
                                    ],
                                ].map(([t, v, I]) => {
                                    const Icon = I as typeof Users;

                                    return (
                                        <article key={String(t)}>
                                            <small>{t}</small>
                                            <Icon />
                                            <strong>{v}</strong>
                                            <span>
                                                Updated from customer data
                                            </span>
                                        </article>
                                    );
                                })}
                            </div>

                            {/* Analytics charts */}
                            <div className="charts">
                                <article>
                                    <h3>Retention performance</h3>
                                    <p>
                                        Customer retention trend over time
                                    </p>

                                    <div className="chart">
                                        <ResponsiveContainer>
                                            <AreaChart data={demo}>
                                                <defs>
                                                    <linearGradient
                                                        id="g"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor="#27b88a"
                                                            stopOpacity=".3"
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor="#27b88a"
                                                            stopOpacity="0"
                                                        />
                                                    </linearGradient>
                                                </defs>

                                                <CartesianGrid
                                                    strokeDasharray="3 3"
                                                    vertical={false}
                                                />

                                                <XAxis dataKey="month" />
                                                <YAxis />
                                                <Tooltip />

                                                <Area
                                                    dataKey="retention"
                                                    stroke="#20b987"
                                                    fill="url(#g)"
                                                />

                                                <Area
                                                    dataKey="churn"
                                                    stroke="#8978ed"
                                                    fill="none"
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </article>

                                <article>
                                    <h3>Churn by contract</h3>
                                    <p>
                                        Illustrative segment comparison
                                    </p>

                                    <div className="chart">
                                        <ResponsiveContainer>
                                            <BarChart
                                                data={[
                                                    { name: 'Monthly', rate: 42 },
                                                    { name: 'One year', rate: 18 },
                                                    { name: 'Two year', rate: 7 },
                                                ]}
                                            >
                                                <CartesianGrid
                                                    strokeDasharray="3 3"
                                                />

                                                <XAxis dataKey="name" />
                                                <YAxis />
                                                <Tooltip />

                                                <Bar
                                                    dataKey="rate"
                                                    fill="#8978ed"
                                                    radius={[6, 6, 0, 0]}
                                                />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>

                                    <div className="insight">
                                        <Sparkles />
                                        Month-to-month customers may need
                                        targeted retention offers.
                                    </div>
                                </article>
                            </div>

                            {/* Recent customers */}
                            <article className="table-card">
                                <h3>Recent customer records</h3>

                                <CustomerTable
                                    rows={customers.slice(0, 6)}
                                />
                            </article>
                        </>
                    )}

                    {/* Customers page */}
                    {page === 'Customers' && (
                        <article className="table-card">
                            <h3>Customer directory</h3>

                            <CustomerTable
                                rows={customers.filter(c =>
                                    c.external_id
                                        .toLowerCase()
                                        .includes(q.toLowerCase())
                                )}
                            />
                        </article>
                    )}

                    {/* Data upload page */}
                    {page === 'Data upload' && (
                        <div className="upload-card">
                            <UploadCloud size={36} />

                            <h2>Import customer data</h2>

                            <p>
                                Upload the IBM Telco Customer Churn CSV file.
                            </p>

                            <input
                                type="file"
                                accept=".csv"
                                onChange={e =>
                                    setFile(e.target.files?.[0] || null)
                                }
                            />

                            <p className="muted">
                                Required columns: customerID, tenure,
                                Contract, MonthlyCharges, TotalCharges, Churn
                            </p>

                            <button
                                className="primary"
                                disabled={!file}
                                onClick={upload}
                            >
                                Upload and analyze
                                <ArrowUpRight />
                            </button>
                        </div>
                    )}

                    {/* Churn analysis page */}
                    {page === 'Churn analysis' && (
                        <div className="analysis">
                            <article>
                                <h3>
                                    Churn signals & recommendations
                                </h3>

                                <p>
                                    Prioritize these customer segments
                                    for investigation.
                                </p>

                                <h4>
                                    01　Review month-to-month contracts
                                </h4>

                                <p>
                                    Compare tenure, billing and service
                                    usage for short-term customers.
                                </p>

                                <h4>
                                    02　Investigate early-life churn
                                </h4>

                                <p>
                                    Review customers with less than
                                    six months of tenure.
                                </p>

                                <h4>
                                    03　Compare payment experiences
                                </h4>

                                <p>
                                    Explore relationships between payment
                                    methods and churn.
                                </p>
                            </article>
                        </div>
                    )}

                    {/* Reports page */}
                    {page === 'Reports' && (
                        <Reports
                            token={token}
                            notify={notify}
                        />
                    )}

                    {/* Footer */}
                    <footer>
                        © 2026 Retainly Analytics
                        <span>● All systems operational</span>
                    </footer>
                </section>
            </main>

            {/* Notifications */}
            {toast && (
                <div className="toast">
                    <CheckCircle2 />
                    {toast}
                </div>
            )}
        </div>
    );
}

// Customer table component
function CustomerTable({ rows }: { rows: Customer[] }) {
    return (
        <div className="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>CUSTOMER</th>
                        <th>TENURE</th>
                        <th>CONTRACT</th>
                        <th>MONTHLY SPEND</th>
                        <th>STATUS</th>
                    </tr>
                </thead>

                <tbody>
                    {rows.map(c => (
                        <tr key={c.id}>
                            <td>{c.external_id}</td>
                            <td>{c.tenure} months</td>
                            <td>{c.contract}</td>
                            <td>
                                ${Number(c.monthly_charges).toFixed(2)}
                            </td>
                            <td>
                                <span
                                    className={
                                        c.churn ? 'churn' : 'active'
                                    }
                                >
                                    {c.churn ? 'Churned' : 'Active'}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {!rows.length && (
                <p className="empty">
                    No records yet. Import the CSV dataset to get started.
                </p>
            )}
        </div>
    );
}

// Reports component
function Reports({
    token,
    notify,
}: {
    token: string;
    notify: (s: string) => void;
}) {
    const [title, setTitle] = useState('Monthly retention review');
    const [items, setItems] = useState<any[]>([]);

    // Load saved reports
    useEffect(() => {
        fetch(API + '/api/reports', {
            headers: {
                Authorization: 'Bearer ' + token,
            },
        })
            .then(r => r.json())
            .then(setItems)
            .catch(() => { });
    }, [token]);

    // Save new report
    async function save() {
        const r = await fetch(API + '/api/reports', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token,
            },
            body: JSON.stringify({
                title,
                description: 'Retention analysis report',
            }),
        });

        if (r.ok) {
            setItems([await r.json(), ...items]);
            notify('Report saved');
        }
    }

    return (
        <article className="table-card">
            <h3>Saved reports</h3>

            <div className="report-form">
                <input
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                />

                <button
                    className="primary"
                    onClick={save}
                >
                    ＋ Create report
                </button>
            </div>

            {items.map(x => (
                <p className="report" key={x.id}>
                    <FileText />
                    {x.title}
                </p>
            ))}
        </article>
    );
}
