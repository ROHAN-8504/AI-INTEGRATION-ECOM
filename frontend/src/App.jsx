import { useState, useEffect } from 'react';

const API = 'http://localhost:5000/api';

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [chat, setChat] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API}/products`).then(r => r.json()).then(setProducts);
  }, []);

  const addToCart = (p) => setCart([...cart, p]);

  const askAI = async () => {
    if (!chat.trim()) return;
    const userMsg = chat;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChat('');
    setLoading(true);
    
    const res = await fetch(`${API}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMsg })
    });
    const data = await res.json();
    setMessages(prev => [...prev, { role: 'ai', text: data.reply }]);
    setLoading(false);
  };

  const seed = () => fetch(`${API}/seed`, { method: 'POST' }).then(() => 
    fetch(`${API}/products`).then(r => r.json()).then(setProducts)
  );

  return (
    <div style={{ fontFamily: 'system-ui', background: '#1a1a2e', minHeight: '100vh', color: '#fff' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: 20 }}>
        <h1 style={{ textAlign: 'center', marginBottom: 20 }}>🛒 AI Shop</h1>

        {/* AI Chat - Gemini Style */}
        <div style={{ background: '#16213e', borderRadius: 16, padding: 20, marginBottom: 25 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 15 }}>
            <span style={{ fontSize: 24 }}>✨</span>
            <h3 style={{ margin: 0 }}>AI Shopping Assistant</h3>
          </div>
          
          {/* Chat Messages */}
          <div style={{ maxHeight: 300, overflowY: 'auto', marginBottom: 15 }}>
            {messages.length === 0 && (
              <div style={{ color: '#888', textAlign: 'center', padding: 30 }}>
                Ask me anything about products! Try "What electronics do you have?" or "Recommend something under $300"
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} style={{ 
                display: 'flex', 
                justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
                marginBottom: 12 
              }}>
                <div style={{
                  background: m.role === 'user' ? '#4f46e5' : '#0f3460',
                  padding: '12px 16px',
                  borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  maxWidth: '80%',
                  lineHeight: 1.5
                }}>
                  {m.role === 'ai' && <span style={{ marginRight: 8 }}>🤖</span>}
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', gap: 8, padding: 15 }}>
                <div style={{ width: 8, height: 8, background: '#4f46e5', borderRadius: '50%', animation: 'pulse 1s infinite' }}></div>
                <div style={{ width: 8, height: 8, background: '#4f46e5', borderRadius: '50%', animation: 'pulse 1s infinite 0.2s' }}></div>
                <div style={{ width: 8, height: 8, background: '#4f46e5', borderRadius: '50%', animation: 'pulse 1s infinite 0.4s' }}></div>
              </div>
            )}
          </div>

          {/* Input */}
          <div style={{ display: 'flex', gap: 10 }}>
            <input 
              value={chat} 
              onChange={e => setChat(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && askAI()}
              placeholder="Ask AI for recommendations..." 
              style={{ 
                flex: 1, padding: 14, borderRadius: 25, border: 'none',
                background: '#0f3460', color: '#fff', fontSize: 15, outline: 'none'
              }}
            />
            <button onClick={askAI} style={{ 
              padding: '14px 24px', borderRadius: 25, border: 'none',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: '#fff', fontWeight: 'bold', cursor: 'pointer'
            }}>
              Send ➤
            </button>
          </div>
        </div>

        {/* Products Grid */}
        <h2 style={{ marginBottom: 15 }}>📦 Products</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 15, marginBottom: 25 }}>
          {products.map(p => (
            <div key={p._id} style={{ 
              background: '#16213e', padding: 20, borderRadius: 12, textAlign: 'center',
              transition: 'transform 0.2s', cursor: 'pointer'
            }}>
              <div style={{ fontSize: 45, marginBottom: 10 }}>{p.image}</div>
              <h4 style={{ margin: '5px 0' }}>{p.name}</h4>
              <p style={{ color: '#4ade80', fontWeight: 'bold', margin: '5px 0' }}>${p.price}</p>
              <button onClick={() => addToCart(p)} style={{ 
                padding: '8px 16px', borderRadius: 20, border: 'none',
                background: '#4f46e5', color: '#fff', cursor: 'pointer', marginTop: 8
              }}>
                Add to Cart
              </button>
            </div>
          ))}
        </div>

        {/* Cart */}
        <div style={{ background: '#16213e', padding: 20, borderRadius: 12 }}>
          <h3>🛍️ Cart ({cart.length})</h3>
          {cart.length === 0 ? (
            <p style={{ color: '#888' }}>Your cart is empty</p>
          ) : (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                {cart.map((c, i) => (
                  <span key={i} style={{ background: '#0f3460', padding: '5px 12px', borderRadius: 15 }}>
                    {c.image} {c.name}
                  </span>
                ))}
              </div>
              <p style={{ color: '#4ade80', fontSize: 18, fontWeight: 'bold' }}>
                Total: ${cart.reduce((a, c) => a + c.price, 0)}
              </p>
            </>
          )}
        </div>

        <button onClick={seed} style={{ 
          marginTop: 20, padding: '12px 24px', borderRadius: 8, border: 'none',
          background: '#333', color: '#fff', cursor: 'pointer'
        }}>
          🌱 Seed Sample Products
        </button>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        button:hover { opacity: 0.9; transform: scale(1.02); }
      `}</style>
    </div>
  );
}
