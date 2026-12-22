
// app/governance/[id]/components/Tabs.js
"use client"
import { useState } from "react"
import styles from "./Tabs.module.css"

export default function Tabs({ tabs }) {
  const [activeKey, setActiveKey] = useState(tabs[0]?.key)

  const activeTab = tabs.find((t) => t.key === activeKey)

  return (
    <div className={styles.tabs}>
      <div className={styles.tabList} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeKey === tab.key}
            className={
              activeKey === tab.key
                ? `${styles.tab} ${styles.tabActive}`
                : styles.tab
            }
            onClick={() => setActiveKey(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className={styles.tabPanel} role="tabpanel">
        {activeTab?.content}
      </div>
    </div>
  )
}