import React, { useState } from "react";
import PassportStamp from "./PassportStamp";
import { useLanguage } from "./context/LanguageContext";
import { translations } from "../assets/data/translations";
import {
    GOVERNORATE_STAMPS,
    SPECIAL_STAMPS,
    TOTAL_STAMPS
} from "../assets/data/cityStamps";

function StampPreview() {
    const { language } = useLanguage();
    const t = translations[language];
    const [city, setCity] = useState("Cairo");
    const [trigger, setTrigger] = useState(0);

    const handleCityChange = (event) => {
        setCity(event.target.value);
        setTrigger(0);
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                background: "#F0EBDF",
                padding: "30px 20px",
                textAlign: "center",
                color: "#203D54"
            }}
        >
            <h1>{t.egyptianPassport}</h1>

            <p>
                {TOTAL_STAMPS.toLocaleString(
                    language === "ar" ? "ar-EG" : "en-US"
                )}{" "}
                {t.collectibleDestinations}
            </p>

            <select
                value={city}
                onChange={handleCityChange}
                style={{
                    padding: "14px 20px",
                    border: "1px solid #203D54",
                    borderRadius: "6px",
                    background: "#FAF5E9",
                    color: "#203D54",
                    fontSize: "16px",
                    width: "100%",
                    maxWidth: "350px"
                }}
            >
                <optgroup label={t.governorateCollection}>
                    {Object.entries(GOVERNORATE_STAMPS).map(
                        ([name, stamp]) => (
                            <option key={name} value={name}>
                                {language === "ar" ? stamp.arabic : name}
                            </option>
                        )
                    )}
                </optgroup>

                <optgroup label={t.specialEditions}>
                    {Object.entries(SPECIAL_STAMPS).map(
                        ([name, stamp]) => (
                            <option key={name} value={name}>
                                {language === "ar" ? stamp.arabic : name}
                            </option>
                        )
                    )}
                </optgroup>
            </select>

            <PassportStamp
                city={city}
                trigger={trigger}
            />

            <button
                onClick={() => setTrigger((previous) => previous + 1)}
                style={{
                    background: "#203D54",
                    color: "#FFFFFF",
                    padding: "15px 35px",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "16px",
                    cursor: "pointer"
                }}
            >
                {trigger === 0
                    ? t.stampPassport
                    : t.replayAnimation}
            </button>

        </div>
    );
}

export default StampPreview;