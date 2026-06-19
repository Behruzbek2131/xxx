import React, { useState, useEffect } from 'react';
import './index.css';

const dropdownItems = ['First Item', 'Second Item', 'Third Item', 'Fourth Item', 'Fifth Item'];
const tempUnits = ['Fahrenheit', 'Celsius', 'Kelvin'];

export default function App() {
  // --- 1. Dropdown State ---
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // --- 2. Reddit Dashboard State ---
  const [lanes, setLanes] = useState(['learnprogramming', 'javascript']);
  const [laneData, setLaneData] = useState({});
  const [loadingLanes, setLoadingLanes] = useState({});
  const [activeMenu, setActiveMenu] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [newSubreddit, setNewSubreddit] = useState('');

  // --- 3. Temperature Converter State ---
  const [tempValue, setTempValue] = useState('');
  const [fromUnit, setFromUnit] = useState('');
  const [toUnit, setToUnit] = useState('');
  const [conversionResult, setConversionResult] = useState('');

  // Reddit API funksiyasi
  const fetchRedditData = async (subreddit) => {
    setLoadingLanes(prev => ({ ...prev, [subreddit]: true }));
    try {
      const response = await fetch(`https://www.reddit.com/r/${subreddit}.json`);
      if (!response.ok) throw new Error('Xato');
      const json = await response.json();
      const posts = json.data.children.map(child => ({
        id: child.data.id,
        title: child.data.title,
        ups: child.data.ups,
        url: `https://www.reddit.com${child.data.permalink}`
      })).slice(0, 5);
      setLaneData(prev => ({ ...prev, [subreddit]: posts }));
    } catch (e) {
      setLaneData(prev => ({ ...prev, [subreddit]: [] }));
    } finally {
      setLoadingLanes(prev => ({ ...prev, [subreddit]: false }));
    }
  };

  useEffect(() => {
    lanes.forEach(lane => {
      if (!laneData[lane]) fetchRedditData(lane);
    });
  }, [lanes]);

  const handleAddSubreddit = (e) => {
    e.preventDefault();
    const name = newSubreddit.trim().toLowerCase();
    if (name && !lanes.includes(name)) {
      setLanes([...lanes, name]);
      setNewSubreddit('');
      setShowPopup(false);
    }
  };

  // Harorat hisoblash mantiqi
  const handleConvertTemperature = (e) => {
    e.preventDefault();
    const num = parseFloat(tempValue);
    if (isNaN(num)) return;

    let celsius;
    // Barcha qiymatlarni avval Celsiusga o'tkazib olamiz
    if (fromUnit === 'Celsius') celsius = num;
    else if (fromUnit === 'Fahrenheit') celsius = (num - 32) * 5 / 9;
    else if (fromUnit === 'Kelvin') celsius = num - 273.15;

    let finalResult;
    // Celsiusdan kerakli yakuniy birlikka o'tkazamiz
    if (toUnit === 'Celsius') finalResult = celsius;
    else if (toUnit === 'Fahrenheit') finalResult = (celsius * 9 / 5) + 32;
    else if (toUnit === 'Kelvin') finalResult = celsius + 273.15;

    // Natijani rasm formatidek chiroyli qilib matnga chiqaramiz
    setConversionResult(`${num} ${fromUnit} is ${finalResult.toFixed(1).replace('.0', '')} ${toUnit}`);
  };

  // Tugmani faollashtirish sharti: 3 ta maydon ham to'la bo'lishi kerak
  const isConverterDisabled = !tempValue || !fromUnit || !toUnit;

  return (
    <div className="app-container">

      {/* ================= SECTION 1: DROPDOWN ================= */}
      <div className="section-divider">
        <h3 style={{ marginBottom: '20px', color: '#666' }}>#1 Custom Dropdown</h3>
        <div className="dropdown-container">
          <div
            className={`dropdown-header ${isDropdownOpen ? 'open' : ''}`}
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <span>{selectedItem ? selectedItem : 'Select an Item'}</span>
            <span className="dropdown-arrow">{isDropdownOpen ? '▲' : '▼'}</span>
          </div>
          {isDropdownOpen && (
            <ul className="dropdown-list">
              {dropdownItems.map((item, index) => {
                const isSelected = selectedItem === item;
                return (
                  <li
                    key={index}
                    className={`dropdown-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedItem(item);
                      setIsDropdownOpen(false);
                    }}
                  >
                    <span>{item}</span>
                    {isSelected && <span className="checkmark-circle">✓</span>}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* ================= SECTION 2: REDDIT DASHBOARD ================= */}
      <div className="section-divider">
        <h3 style={{ marginBottom: '20px', color: '#666' }}>#2 Reddit Dashboard</h3>
        <div className="dashboard-board">
          {lanes.map((lane) => (
            <div className="lane" key={lane}>
              <div className="lane-header">
                <span>/r/{lane}</span>
                <span className="menu-trigger" onClick={() => setActiveMenu(activeMenu === lane ? null : lane)}>⋮</span>
                {activeMenu === lane && (
                  <div className="action-menu">
                    <button className="menu-btn" onClick={() => { fetchRedditData(lane); setActiveMenu(null); }}>Refresh</button>
                    <button className="menu-btn" style={{ color: 'red' }} onClick={() => { setLanes(lanes.filter(l => l !== lane)); setActiveMenu(null); }}>Delete</button>
                  </div>
                )}
              </div>
              <div className="posts-list">
                {loadingLanes[lane] ? (
                  <div className="loading">Loading...</div>
                ) : laneData[lane] && laneData[lane].length > 0 ? (
                  laneData[lane].map(post => (
                    <a href={post.url} target="_blank" rel="noreferrer" className="post-card" key={post.id}>
                      <div className="votes-box">
                        <span className="vote-arrow">▲</span>
                        <span className="vote-count">{post.ups}</span>
                      </div>
                      <div className="post-title">{post.title}</div>
                    </a>
                  ))
                ) : (
                  <div className="loading">No posts found.</div>
                )}
              </div>
            </div>
          ))}
          <div className="add-lane-card">
            {!showPopup ? (
              <button className="add-btn-circle" onClick={() => setShowPopup(true)}>+</button>
            ) : (
              <form className="popup-box" onSubmit={handleAddSubreddit}>
                <div className="popup-title">Enter the name of subreddit</div>
                <input
                  type="text"
                  className="popup-input"
                  value={newSubreddit}
                  onChange={(e) => setNewSubreddit(e.target.value)}
                  required
                  autoFocus
                />
                <button type="submit" className="popup-submit">Add Subreddit</button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ================= SECTION 3: TEMPERATURE CONVERTER ================= */}
      <div>
        <h3 style={{ marginBottom: '20px', color: '#666' }}>#3 Temperature Converter</h3>
        <div className="converter-card">
          <h2 className="converter-title">Temperature Converter</h2>
          <div className="converter-subtitle">Enter the temperature, select units and submit</div>

          <form className="converter-form" onSubmit={handleConvertTemperature}>
            <input
              type="number"
              className="converter-input"
              placeholder="0.00"
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
            />

            <select
              className="converter-select"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
            >
              <option value="" disabled hidden>From Unit</option>
              {tempUnits.map(unit => <option key={unit} value={unit}>{unit}</option>)}
            </select>

            <select
              className="converter-select"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
            >
              <option value="" disabled hidden>To Unit</option>
              {tempUnits.map(unit => <option key={unit} value={unit}>{unit}</option>)}
            </select>

            <button
              type="submit"
              className="converter-btn"
              disabled={isConverterDisabled}
            >
              Convert
            </button>
          </form>

          {conversionResult && (
            <div className="converter-result">
              {conversionResult}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}