import React from "react";

const GovtGuidePage = () => {
  return (
    <div style={{ 
      display: "flex", 
      justifyContent: "center", 
      alignItems: "center", 
      minHeight: "100vh",
      background: "#f5f5f5",
      padding: "20px"
    }}>
      <div style={{
        background: "#fff",
        padding: "30px",
        borderRadius: "10px",
        maxWidth: "600px",
        textAlign: "center",
        boxShadow: "0 0 10px rgba(0,0,0,0.1)"
      }}>
        <h2 style={{ color: "red", marginBottom: "15px" }}>
          महत्वपूर्ण सूचना
        </h2>

        <p style={{ fontSize: "18px", lineHeight: "1.6" }}>
          सरकारी आदेश के अनुसार इस प्लेटफॉर्म पर ऑनलाइन गेमिंग सेवाओं को
          अस्थायी रूप से बंद कर दिया गया है।
        </p>

        <p style={{ fontSize: "16px", marginTop: "15px" }}>
          कृपया आगे की जानकारी और अपडेट के लिए कुछ समय बाद पुनः जांच करें।
        </p>

        <p style={{ marginTop: "20px", fontWeight: "bold" }}>
          धन्यवाद।
        </p>
      </div>
    </div>
  );
};

export default GovtGuidePage;