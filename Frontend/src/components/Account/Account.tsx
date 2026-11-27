import { useEffect, useState } from 'react'
import RegisterLogin from './RegisterLogin'
import Info from './Info'
import Tabs from './Tabs'

type AccountProps = {
    active: boolean
}

export default function Account({ active }: AccountProps) {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
    const handleAuthenticated = () => setIsAuthenticated(true)
    const handleSignedOut = () => setIsAuthenticated(false)

    useEffect(() => {
        let cancelled = false;

        async function verifyToken() {
            try {
                const response = await fetch('http://localhost:5500/api/auth/verify', {
                    method: 'POST',
                    credentials: 'include'
                })
                if (!cancelled) {
                    setIsAuthenticated(response.ok);
                }
            } catch (error) {
                console.error('Could not verify session:', error);
                if (!cancelled) {
                    setIsAuthenticated(false);
                }
            }
        }

        verifyToken()
        return () => {
            cancelled = true;
        }
    }, [])

    return (
        <div className={`${active ? 'flex' : 'hidden'} p-4 flex-col space-y-4 bg-[#090d16]`}>
            {isAuthenticated === true && (
                <>
                    <Info onSignedOut={handleSignedOut} />
                    <Tabs />
                </>
            )}
            {isAuthenticated === false && <RegisterLogin onAuthenticated={handleAuthenticated} />}
        </div>
    )
}
