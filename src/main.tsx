import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

console.log('=== STARTING APP ===')

const rootElement = document.getElementById('root')
console.log('Root element found:', !!rootElement)

if (!rootElement) {
  console.error('Root element not found!')
} else {
  createRoot(rootElement).render(
    <StrictMode>
      <div style={{ padding: '40px', fontFamily: 'system-ui, sans-serif' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '16px', color: '#333' }}>
          Cargo Auctions
        </h1>
        <p style={{ fontSize: '16px', color: '#666', marginBottom: '20px' }}>
          Application is running successfully
        </p>
        <div style={{ padding: '20px', background: '#f0f0f0', borderRadius: '8px' }}>
          <p style={{ margin: 0 }}>If you can see this, React is working!</p>
        </div>
      </div>
    </StrictMode>,
  )
  console.log('Render complete')
}
