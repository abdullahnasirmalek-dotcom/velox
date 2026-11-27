import { useState, type FormEvent } from 'react'
import favIcon from '../../assets/velox.svg'

type RegsiterLoginProps = {
    onAuthenticated: () => void
}

function LoginForm({ onAuthenticated }: RegsiterLoginProps) {
    const [emailValue, setEmailValue] = useState('')
    const [pwdValue, setPwdValue] = useState('')
    const [message, setMessage] = useState('')

    const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        try {
            const response = await fetch('http://localhost:5500/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: emailValue, password: pwdValue }),
                credentials: 'include'
            });

            const contentType = response.headers.get('content-type') || ''
            const data = contentType.includes('application/json')
                ? await response.json()
                : { message: await response.text() }

            if (response.ok) {
                if (data.accessToken) {
                    localStorage.setItem('token', data.accessToken)
                }
                setMessage('Login successful!')
                onAuthenticated?.()
            } else {
                setMessage(data.message || 'Login failed.')
            }
        } catch (error) {
            console.error('Network or server error:', error)
            setMessage('Failed to connect to the server.')
        }
    };

    return (
        <>
            <form id="loginForm" onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-400">EMAIL ADDRESS</label>
                    <div className="relative">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="mail" aria-hidden="true" className="lucide lucide-mail w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path><rect x="2" y="4" width="20" height="16" rx="2"></rect></svg>
                        <input type="email" required onChange={(event) => setEmailValue(event.target.value)} value={emailValue} placeholder="alex@example.com" className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-all" />
                    </div>
                </div>
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-mono text-slate-400">PASSWORD</label>
                        <a href="#" onClick={(event) => { event.preventDefault(); window.alert('Password reset link sent to your email.') }} className="text-[11px] text-sky-400 hover:underline">Forgot?</a>
                    </div>
                    <div className="relative">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="lock" aria-hidden="true" className="lucide lucide-lock w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                        <input type="password" required onChange={(event) => setPwdValue(event.target.value)} value={pwdValue} placeholder="••••••••" className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-all" />
                    </div>
                </div>
                {message && <p role="status" className="text-sm text-slate-300">{message}</p>}
                <button type="submit" className="w-full bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 mt-2" >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="log-in" aria-hidden="true" className="lucide lucide-log-in w-4 h-4"><path d="m10 17 5-5-5-5"></path><path d="M15 12H3"></path><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path></svg>
                    <span >Sign In</span>
                </button>
            </form>
        </>
    )
}

function RegisterForm() {
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')

    const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        try {
            const response = await fetch('http://localhost:5500/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password }),
            })
            const contentType = response.headers.get('content-type') || ''
            const data = contentType.includes('application/json')
                ? await response.json()
                : { message: await response.text() }

            setMessage(response.ok ? data.message || 'Account created successfully.' : data.message || 'Registration failed.')
        } catch (error) {
            console.error('Network or server error:', error)
            setMessage('Failed to connect to the server.')
        }
    }

    return (
        <>

            <form id="registerForm" onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-400">USERNAME</label>
                    <div className="relative">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="user" aria-hidden="true" className="lucide lucide-user w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                        <input type="text" required onChange={(event) => setUsername(event.target.value)} value={username} placeholder="alexchen" className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-all" />
                    </div>
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-400">EMAIL ADDRESS</label>
                    <div className="relative">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="mail" aria-hidden="true" className="lucide lucide-mail w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path><rect x="2" y="4" width="20" height="16" rx="2"></rect></svg>
                        <input type="email" required onChange={(event) => setEmail(event.target.value)} value={email} placeholder="alex@example.com" className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-all" />
                    </div>
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-400">PASSWORD</label>
                    <div className="relative">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="lock" aria-hidden="true" className="lucide lucide-lock w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                        <input type="password" required minLength={8} onChange={(event) => setPassword(event.target.value)} value={password} placeholder="At least 8 characters" className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-all" />
                    </div>
                </div>
                {message && <p role="status" className="text-sm text-slate-300">{message}</p>}
                <button type="submit" className="w-full bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 mt-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="user-plus" aria-hidden="true" className="lucide lucide-user-plus w-4 h-4"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><line x1="19" x2="19" y1="8" y2="14"></line><line x1="22" x2="16" y1="11" y2="11"></line></svg>
                    <span>Create Account</span>
                </button>
            </form>
        </>
    )
}

export default function RegisterLogin({ onAuthenticated }: RegsiterLoginProps) {
    const [activeTab, setActiveTab] = useState('login')
    function handleTabChange(tabID: string) {
        setActiveTab(tabID)

        document.querySelectorAll('.tab-acc').forEach(tab => {
            tab.classList.remove('active', 'text-sky-400', 'border-b-2', 'border-[#38BDF8]', 'bg-[#38bdf80d]')
        })

        document.getElementById(`tabAcc-${tabID}`)?.classList.add('active', 'text-sky-400', 'border-b-2', 'border-[#38BDF8]', 'bg-[#38bdf80d]')
    }

    return (
        <>
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 backdrop-blur-xl shadow-2xl max-w-md w-full mx-auto my-auto">
                <div className="text-center space-y-2">
                    <img src={favIcon} alt="Velox Logo" className="w-12 h-12 mx-auto" />
                    {activeTab === 'login' && <>
                        <div className="text-xl font-bold text-white tracking-tight">Welcome to Velox
                        </div>
                        <div className="text-xs text-slate-400">
                            Sign in to sync reading progress and cloud documents.
                        </div>
                    </>}

                    {activeTab === 'register' && <>
                        <div className="text-xl font-bold text-white tracking-tight">Create Account</div>
                        <div className="text-xs text-slate-400">
                            Start speed reading with custom settings & cloud storage.
                        </div>
                    </>}
                </div>
                <div className="font-mono border-b border-slate-800 text-xs text-slate-100 flex">
                    <button id='tabAcc-login' className="tab-acc flex-1 cursor-pointer py-2.5 text-center font-medium transition-all active bg-[#38bdf80d] text-sky-400 border-b-2 border-[#38BDF8]" onClick={() => handleTabChange('login')}>Sign In</button>
                    <button id='tabAcc-register' className="tab-acc flex-1 cursor-pointer py-2.5 text-center font-medium transition-all" onClick={() => handleTabChange('register')}>Create Account</button>
                </div>
                {activeTab === 'register' && <RegisterForm />}
                {activeTab === 'login' && <LoginForm onAuthenticated={onAuthenticated} />}

            </div>

        </>
    )
}