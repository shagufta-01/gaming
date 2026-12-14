import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import { MdOutlineKeyboardBackspace } from "react-icons/md";
import { useSelector } from "react-redux";

const DEFAULT_COUNTRY_CODE = "91"; // 👈 change to your primary CC if needed

function pickSetting(cookieVal, storeVal) {
  // prefer cookie if present and not "null"
  if (cookieVal && cookieVal !== "null") return String(cookieVal);
  if (storeVal && storeVal !== "null") return String(storeVal);
  return "";
}

function toDigits(raw = "") {
  // keep only 0-9
  return String(raw).replace(/\D+/g, "");
}

function toE164Digits(raw = "", defaultCC = DEFAULT_COUNTRY_CODE) {
  // Remove non-digits
  let digits = toDigits(raw);

  // Some users store numbers as 00<cc>..., normalize that
  if (digits.startsWith("00")) digits = digits.slice(2);

  // If it looks like a 10-digit local number, prepend default country code
  if (digits.length === 10 && defaultCC) {
    return `${defaultCC}${digits}`;
  }

  // Otherwise assume it's already in international format (no +)
  return digits;
}

const SupportComponent = ({ socket, liveUsers }) => {
  const websiteSetting = useSelector(
    (state) => state?.commonSlice?.wenSettingContent
  );
  const settingData = websiteSetting?.data || websiteSetting;

  const [settingCk, setSettingCk] = useState({});
  const navigate = useNavigate();

  // Read cookie safely when settings change
  useEffect(() => {
    const cookieValue = Cookies.get("settingsCookie");
    if (cookieValue) {
      try {
        const parsed = JSON.parse(cookieValue);
        setSettingCk(parsed);
      } catch (err) {
        console.error("Error parsing settingsCookie:", err);
      }
    }
  }, [settingData]);

  // ---- Prepare contact values ----
  const rawCompanyMobile = pickSetting(
    settingCk?.CompanyMobile,
    settingData?.CompanyMobile
  );
  const rawWhatsApp = pickSetting(
    settingCk?.whatsappSupport,
    settingData?.whatsappSupport
  );

  const telDigits = toE164Digits(rawCompanyMobile); // digits only with CC
  const waDigits = toE164Digits(rawWhatsApp); // digits only with CC

  const hasPhone = telDigits.length >= 8; // basic sanity check
  const hasWhatsApp = waDigits.length >= 8;

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const waHref = hasWhatsApp
    ? isIOS
      ? `https://api.whatsapp.com/send?phone=${waDigits}`
      : `https://wa.me/${waDigits}`
    : "#";

  const telHref = hasPhone ? `tel:+${telDigits}` : "#";

  return (
    <>
      {/* <div
        className="pages_back_btn_div"
        onClick={() => navigate(-1)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && navigate(-1)}
      >
        <MdOutlineKeyboardBackspace className="icon" /> <h2>Support</h2>
      </div> */}

      <div className="landing_page_main other_page_main">
        <div className="support_page_img_main_div_outer">
          <div className="support_page_img_main_div">
            <img
              src="./images/Contact us-bro.png"
              className="img-fluid support-image-animated"
              alt="Support"
            />
            <h2>Contact Us</h2>
            <p>
              You can get in touch with us through below platforms. Our team
              will reach out to you as soon as possible.
            </p>
          </div>

          <div className="support_page_btn_main_div">
            {hasPhone && <a href={telHref}>Call</a>}

            {hasWhatsApp && (
              // Avoid target _blank on iOS for deep-link reliability
              <a
                href={waHref}
                rel="noopener noreferrer"
                {...(!isIOS ? { target: "_blank" } : {})}
              >
                Whatsapp
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default SupportComponent;
