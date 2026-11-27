import Header from './components/Header/Header'
import Reader from './components/Reader/Reader'
import Hero from './components/Library/Hero'
import Account from './components/Account/Account'
import Footer from './components/Footer/Footer'
import { useState } from 'react'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState<string>('library')
  const [textID, setTextID] = useState<string>('')

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
  }

  const handleReaderTextID = (ID: string) => {
    setTextID(ID)
  }

  return (
    <>
      <Header handleTabChange={handleTabChange} />
        <Hero active={activeTab === 'library'} handleTabChange={handleTabChange} handleReaderTextID={handleReaderTextID} />
        <Reader active={activeTab === 'reader'} textID={textID} />
        <Account active={activeTab === 'account'} />
      <Footer />
    </>
  )
}

export default App;