import { useEffect, useState } from "react";
import { MdOutlineLightMode, MdOutlineDarkMode } from "react-icons/md";

const DarkTheme = () => {
    const initialTheme = localStorage.getItem("theme") || "dark-theme";
    const [theme, setTheme] = useState(initialTheme);

    const toggleTheme = () => {
        const newTheme = theme === "dark-theme" ? "light-theme" : "dark-theme";
        setTheme(newTheme);
    };

    useEffect(() => {
        document.body.className = theme;
        localStorage.setItem("theme", theme);
    }, [theme]);

    return (
        <div className="dark_light_btn_main">
            <div className={`slider ${theme}`} onClick={toggleTheme}>
                <div className="slider-button">
                    {theme === "dark-theme" ? (
                        <MdOutlineDarkMode title="Dark Mode" className="icon" />
                    ) : (
                        <MdOutlineLightMode title="Light Mode" className="icon" />
                    )}
                </div>
                {/* <div className="theme-label">
                    {theme === "dark-theme" ? "Dark Theme" : "Light Theme"}
                </div> */}
            </div>
        </div>
    );
};

export default DarkTheme;
