import React from 'react'
import { motion } from 'framer-motion'
import { Shield, GitCommit, Download, TerminalSquare } from 'lucide-react'

function App() {
  return (
    <div className="swiss-grid">
      <header className="header">
        <a href="/" className="logo">
          Mindify.
        </a>
        <span className="mono-text">v1.0.0 // Local System</span>
      </header>

      <motion.h1 
        className="hero-title"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <span>The node</span>
        <span>based</span>
        <span className="highlight">workspace.</span>
      </motion.h1>

      <motion.p 
        className="hero-desc"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        Designed for strict precision. Visualize, scramble, and completely own your thoughts. A zero-trust, freeboard canvas built for founders.
      </motion.p>

      <motion.div 
        className="action-area"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <a href="#download" className="btn btn-primary">
          <Download size={20} />
          Windows Build
        </a>
        <a href="#demo" className="btn btn-secondary">
          <GitCommit size={20} />
          Source Code
        </a>
      </motion.div>

      <motion.div 
        className="preview-section"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        <span className="mono-text preview-label">System.Preview</span>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', color: '#555' }}>
          <TerminalSquare size={64} strokeWidth={1} />
          <span className="mono-text">UI Rendering Area</span>
        </div>
      </motion.div>

      <div className="features-header">
        <h2 className="mono-text" style={{ fontSize: '1.2rem' }}>Core Operations //</h2>
      </div>

      <div className="feature-block">
        <span className="feature-number">01</span>
        <h3>Non-Linear Protocol</h3>
        <p>Break away from linear documents. Connect your ideas visually with an infinite, free-flowing canvas that adapts to your mental topography.</p>
      </div>

      <div className="feature-block">
        <span className="feature-number">02</span>
        <h3>AI Scrambling</h3>
        <p>Throw your raw thoughts onto the board and trigger intelligent node scrambling to organize them into rigid, connected structures automatically.</p>
      </div>

      <div className="feature-block">
        <span className="feature-number">03</span>
        <h3>Absolute Privacy</h3>
        <p>Your ideas are locally stored. Everything executes on your machine. Zero cloud telemetry unless explicitly configured. Maximum trust.</p>
      </div>
    </div>
  )
}

export default App
