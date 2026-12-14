import React from "react";

const GamingSuspended = () => {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>⚠️ Service Temporarily Unavailable</h1>

        <p style={styles.text}>
          Government of India ki latest <strong>guidelines & compliance requirements</strong> ke
          chalte, humari online gaming services ko <strong>temporary basis</strong> par band
          kar diya gaya hai.
        </p>

        <p style={styles.text}>
          Yeh decision users ki safety, transparency aur legal compliance ko dhyaan me rakhte
          hue liya gaya hai.
        </p>

        <p style={styles.text}>
          Jaise hi naye rules ke according system fully compliant ho jayega, services
          <strong> dubara resume </strong> kar di jayengi.
        </p>

        <p style={styles.note}>
          Aapke patience aur support ke liye dhanyavaad 🙏
        </p>

        <p style={styles.contact}>
          Agar koi sawal ho to support team se sampark karein.
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f7fa",
    padding: "20px"
  },
  card: {
    maxWidth: "600px",
    backgroundColor: "#fff",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    textAlign: "center"
  },
  title: {
    color: "#d32f2f",
    marginBottom: "20px"
  },
  text: {
    fontSize: "16px",
    color: "#333",
    marginBottom: "12px",
    lineHeight: "1.6"
  },
  note: {
    marginTop: "20px",
    fontWeight: "bold",
    color: "#2e7d32"
  },
  contact: {
    marginTop: "10px",
    fontSize: "14px",
    color: "#555"
  }
};

export default GamingSuspended;
