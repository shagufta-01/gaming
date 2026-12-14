import React, { useState } from "react";
import Carousel from "react-bootstrap/Carousel";
import { Link } from "react-router-dom";

const WelcomeScreens = () => {
  const [index, setIndex] = useState(0);

  const handleNext = () => {
    setIndex((prev) => prev + 1);
  };

  return (
    <div className="welcome_screen_main">
      <Carousel
        fade
        indicators={true}
        interval={null} // ❌ auto slide off
        activeIndex={index}
        onSelect={(selectedIndex) => setIndex(selectedIndex)}
      >
        {/* SCREEN 1 */}
        <Carousel.Item>
          <div className="welcome_card">
            <img src="./images/ncr-fun-logo.png" alt="welcome" />

            <h3>Welcome to NCR-Fun</h3>
            <p className="subtitle">
              India’s Trusted Real Money Gaming Platform
            </p>

            <div className="card_box">
              <p>🎮 Play Games</p>
              <p>💰 Earn Real Cash</p>
              <p>⚡ Instant Withdrawals</p>
            </div>

            <button className="welcome_btn" onClick={handleNext}>
              Continue
            </button>
          </div>
        </Carousel.Item>

        {/* SCREEN 2 */}
        <Carousel.Item>
          <div className="welcome_card">
            <img src="./images/ncr-fun-logo.png" alt="refer" />

            <h3>Refer & Earn Bonus</h3>
            <p className="subtitle">Friends जोड़ो, Bonus Withdraw करो</p>

            <div className="card_box">
              <div className="bonus_card">
                <span>20 Players</span>
                <strong>₹1100 Bonus</strong>
              </div>

              <div className="bonus_card">
                <span>30 Players</span>
                <strong>₹2100 Bonus</strong>
              </div>

              <div className="bonus_card">
                <span>50 Players</span>
                <strong>₹5100 Bonus</strong>
              </div>
            </div>

            <div className="special_users_box">
              <h4>🌟 Special Users को मिलेगा:</h4>
              <ul>
                <li>✅ स्पेशल रिफ़रल प्लान</li>
                <li>✅ अतिरिक्त कमीशन</li>
                <li>✅ एक्सक्लूसिव बेनिफिट्स</li>
              </ul>
            </div>

            <p className="note">
              📞 अधिक जानकारी के लिए Admin/Support से संपर्क करें
            </p>

            <Link to="/login" className="welcome_btn">
              Continue
            </Link>
          </div>
        </Carousel.Item>
      </Carousel>
    </div>
  );
};

export default WelcomeScreens;
