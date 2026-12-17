import React, { useState } from 'react';
import styles from "../../styles/default.module.css";

export default function YesNoDropdown({ onChange }) {
    const [choice, setChoice] = useState('no');

    const handleChange = (event) => {
        const selectedValue = event.target.value; // 'yes' or 'no'
        setChoice(selectedValue);

        if (onChange) {
            onChange(selectedValue === 'yes');
        }
    };

    return (
        <div className="flex items-start gap-3">
            <select
                id="doNotCopy"
                value={choice}
                onChange={handleChange}
                className="min-w-[180px] px-3 py-2 rounded-[10px] cursor-pointer [color-scheme:dark]
                    border border-neon/45 bg-transparent bg-gradient-to-b from-neon/[0.14] to-black/40
                    text-[var(--text-main)] text-[0.95rem] font-semibold shadow-[var(--shadow-soft)]
                    transition duration-150
                    hover:border-neon/75 hover:shadow-neon-hover hover:-translate-y-px
                    focus:outline-none focus:border-[var(--green)] focus:shadow-neon-focus
                    [&_option]:bg-[var(--bg-blue-dark)] [&_option]:text-[var(--text-main)]"
            >
        <option value="" disabled>
            -- Select an option --
        </option>
        <option value="yes">Yes</option>
        <option value="no">No</option>
    </select>

            {choice && (
                <p className={styles.choiceResult}>
                    <strong>{choice.toUpperCase()}</strong>
                </p>
            )}
        </div>
    );
}