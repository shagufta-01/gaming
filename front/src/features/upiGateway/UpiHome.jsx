import { useState } from "react";
import paymentService from "../../services/service";

function UpiHome() {
  const [value, setValue] = useState(1);

  const handleChange = (event) => {
    setValue(() => event.target.value);
  };

  const handleSubmit = () => {
    if (value === undefined || value === null || value <= 0) {
      alert("Please enter a valid number");
    } else {
      const payload = {};
      payload["amount"] = value.toString();
      payload["customer_name"] = "Test";
      payload["customer_email"] = "test@gmail.com";
      payload["customer_mobile"] = "9999999999";

      paymentService.pay({ payload }).then((res) => {
        console.log(res);
        window.location.href = res.data.payment_url;
      });
    }
  };

  return (
    <>
      <div>
        <a href="https://upigateway.com/" target="_blank">
          {/* <img src='/images/black-new.png' className="logo react" alt="React logo" /> */}
        </a>
      </div>
      <h3>Secure Payment by NCR-Fun</h3>
      <div className="form__group field">
        <input
          type="input"
          className="form__field"
          placeholder="Enter Amount"
          name="Amount"
          id="amount"
          value={value}
          onChange={handleChange}
          required
        />
        <label htmlFor="amount" className="form__label">
          enter amount
        </label>
        <button onClick={handleSubmit}>Pay</button>
      </div>
    </>
  );
}

export default UpiHome;
