"use client";
import React, { useState } from "react";
import styles from "../styles/default.module.css";
import Link from "next/link";
import sdr from "../../../public/data/sdrTruckRoutes.json";

export default function SDR() {
    const [routesData, setRoutesData] = useState(() =>
        sdr.Routes.map((item, index) => ({
        id: index + 1,
        route: item.Route,
        driver: item.DefaultDriver,
        }))
    );

  const [driversList, setDriversList] = useState(() =>
    sdr.Drivers.map((d) => d.Name)
  );

  const [newRoute, setNewRoute] = useState("");
  const [newDriver, setNewDriver] = useState("");
  const [driverNameInput, setDriverNameInput] = useState("");
  const [dragOverId, setDragOverId] = useState(null);
  const [draggingDriver, setDraggingDriver] = useState(null);

    const handleRowChange = (id, field, value) => {
        setRoutesData((prev) =>
            prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
        );
    };

    const handleDeleteRow = (id) => {
        setRoutesData((prev) => prev.filter((row) => row.id !== id));
    };

    const handleAddRouteSubmit = (e) => {
        e.preventDefault();
        const trimmedRoute = newRoute.trim();
        const trimmedDriver = newDriver.trim();

        if (!trimmedRoute || !trimmedDriver) return;

        setRoutesData((prev) => [
            ...prev,
            {
                id: Date.now(),
                route: trimmedRoute,
                driver: trimmedDriver,
            },
        ]);

        if (!driversList.includes(trimmedDriver)) {
            setDriversList((prev) => [...prev, trimmedDriver]);
        }

        setNewRoute("");
        setNewDriver("");
    };

    const handleAddDriverSubmit = (e) => {
        e.preventDefault();
        const trimmedName = driverNameInput.trim();
        if (!trimmedName) return;

        if (!driversList.includes(trimmedName)) {
            setDriversList((prev) => [...prev, trimmedName]);
        }

        setDriverNameInput("");
    };

    // Drag-and-Drop Handlers
    const handleDragStart = (e, driverName) => {
        e.dataTransfer.setData("text/plain", driverName);
        e.dataTransfer.effectAllowed = "copy";
        setDraggingDriver(driverName);
    };

    const handleDragEnd = () => {
        setDraggingDriver(null);
        setDragOverId(null);
    };

    const handleDragOver = (e, routeId) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        if (dragOverId !== routeId) {
            setDragOverId(routeId);
        }
    };

    const handleDragLeave = () => {
        setDragOverId(null);
    };

    const handleDrop = (e, routeId) => {
        e.preventDefault();
        const droppedDriver = e.dataTransfer.getData("text/plain");
        setDragOverId(null);
        setDraggingDriver(null);

        if (droppedDriver) {
            handleRowChange(routeId, "driver", droppedDriver);
        }
    };

    const copySummary = () => {
        const summaryDiv = document.getElementById("executive-summary");
        if (!summaryDiv) return;

        const clonedSummary = summaryDiv.cloneNode(true);

        // Remove elements marked with ID 'doNotCopy'
        clonedSummary.querySelectorAll("#doNotCopy").forEach((el) => el.remove());

        // Replace input fields with their values
        clonedSummary.querySelectorAll("input").forEach((input) => {
            const span = document.createElement("span");
            span.className = styles.copiedRouteText;
            span.textContent = input.value || "--";
            input.replaceWith(span);
        });

        const plainLines = [];
        const htmlBlocks = [];

        clonedSummary.querySelectorAll("ul").forEach((ul) => {
            const wrapper = document.createElement("div");
            wrapper.className = styles.copiedSummaryList;

            const items = Array.from(ul.querySelectorAll("li"));
            items.forEach((li, index) => {
                const inputs = Array.from(li.querySelectorAll("input"));
                const spans = Array.from(li.querySelectorAll("span"));

                const routeText =
                (inputs[0]?.value ?? spans[0]?.textContent)?.trim() || "--";
                const driverText =
                (inputs[1]?.value ?? spans[2]?.textContent)?.trim() || "--";

                plainLines.push(`${routeText}: ${driverText}`);

                const lineDiv = document.createElement("div");
                lineDiv.className = styles.copiedSummaryItem;
                lineDiv.innerHTML = `<strong>${routeText}</strong>: ${driverText}`;

                if (index < items.length - 1) {
                    lineDiv.appendChild(document.createElement("br"));
                    lineDiv.appendChild(document.createElement("br"));
                }

                wrapper.appendChild(lineDiv);
            });

            htmlBlocks.push(wrapper.innerHTML);
            ul.replaceWith(wrapper);
        });

        const htmlContent =
        htmlBlocks.length > 0 ? htmlBlocks.join("") : clonedSummary.innerHTML;
        const plainText = plainLines.join("\n\n");

        const clipboardItem = new ClipboardItem({
            "text/html": new Blob([htmlContent], { type: "text/html" }),
            "text/plain": new Blob([plainText], { type: "text/plain" }),
        });

        navigator.clipboard
            .write([clipboardItem])
            .then(() => alert("Routes list copied to clipboard!"))
            .catch((err) => console.error("Failed to copy:", err));
    };

    return (
        <div className={`${styles.main} ${styles.sdrPage}`}>
            {/* Top Command Bar */}
            <div className={styles.container}>
                <div className={styles.leftButtons}>
                    <button
                        type="button"
                        className={styles.copyButton}
                        onClick={copySummary}
                    >
                        Copy Executive Summary
                    </button>
                </div>

                <div className={styles.rightButtons}>
                    <Link href="/" className={styles.tableLink}>
                        Home
                    </Link>
                    <Link href="/table" className={styles.tableLink}>
                        Table
                    </Link>
                    <Link href="/cons" className={styles.tableLink}>
                        Cons by Opar
                    </Link>
                </div>
            </div>

            {/* Add Route Section */}
            <section id="doNotCopy" className={`${styles.section} ${styles.sdrSection}`}>
                <h2 className={styles.subHeading}>Add Route</h2>
                <form onSubmit={handleAddRouteSubmit} className={styles.addRouteForm}>
                    <input
                        type="text"
                        placeholder="Route (e.g. CVG61 / LUK52)"
                        className={`${styles.input} ${styles.sdrFormInput}`}
                        value={newRoute}
                        onChange={(e) => setNewRoute(e.target.value)}
                        required
                    />
                    <input
                        type="text"
                        placeholder="Driver (e.g. J. Smith)"
                        className={`${styles.input} ${styles.sdrFormInput}`}
                        value={newDriver}
                        onChange={(e) => setNewDriver(e.target.value)}
                        required
                    />
                    <button type="submit" className={styles.button}>
                        Add to List
                    </button>
                </form>
            </section>

            {/* Main Workspace: Routes List + Draggable Drivers List */}
            <div className={styles.sdrWorkspace}>
                {/* Routes List Panel */}
                <section className={`${styles.section} ${styles.sdrPanel}`}>
                    <h2 className={styles.subHeading}>Routes &amp; Default Drivers</h2>

                    <div id="executive-summary">
                        <ul className={styles.routeList}>
                            {routesData.map((row) => {
                                const isHovered = dragOverId === row.id;
                                return (
                                    <li
                                        key={row.id}
                                        onDragOver={(e) => handleDragOver(e, row.id)}
                                        onDragLeave={handleDragLeave}
                                        onDrop={(e) => handleDrop(e, row.id)}
                                        className={`${styles.routeItem} ${
                                            isHovered ? styles.routeItemDragOver : ""
                                        }`}
                                    >
                                        <input
                                            type="text"
                                            className={`${styles.input} ${styles.routeInput}`}
                                            value={row.route}
                                            onChange={(event) =>
                                                handleRowChange(row.id, "route", event.target.value)
                                            }
                                        />

                                        <span className={styles.routeSeparator}>:</span>

                                        <input
                                            type="text"
                                            className={`${styles.input} ${styles.driverInput}`}
                                            value={row.driver}
                                            onChange={(event) =>
                                                handleRowChange(row.id, "driver", event.target.value)
                                            }
                                        />

                                        <button
                                            id="doNotCopy"
                                            type="button"
                                            onClick={() => handleDeleteRow(row.id)}
                                            title="Remove route"
                                            className={styles.deleteRouteButton}
                                        >
                                            X
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </section>

                {/* Draggable Drivers Pool Panel */}
                <aside id="doNotCopy" className={`${styles.section} ${styles.sdrPanel}`}>
                    <h2 className={styles.subHeading}>Drivers</h2>
                    <p className={styles.driversHint}>
                        Drag a driver onto a route row to assign them. Names stay in the
                        list.
                    </p>

                    <form onSubmit={handleAddDriverSubmit} className={styles.addDriverForm}>
                        <input
                            type="text"
                            placeholder="New driver (e.g. A. Taylor)"
                            className={`${styles.input} ${styles.addDriverInput}`}
                            value={driverNameInput}
                            onChange={(e) => setDriverNameInput(e.target.value)}
                            required
                        />
                        <button type="submit" className={styles.button}>
                            Add Driver
                        </button>
                    </form>

                    <ul className={styles.driversList}>
                        {driversList.map((driverName) => {
                            const isDragging = draggingDriver === driverName;
                            return (
                                <li
                                    key={driverName}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, driverName)}
                                    onDragEnd={handleDragEnd}
                                    className={`${styles.driverChip} ${
                                        isDragging ? styles.driverChipDragging : ""
                                    }`}
                                >
                                    {driverName}
                                </li>
                            );
                        })}
                    </ul>
                </aside>
            </div>
        </div>
    );
}