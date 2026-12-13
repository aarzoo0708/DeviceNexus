import { useState } from "react";
import { Outlet } from "react-router";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import styles from "./AppLayout.module.css";
import { useAppData } from "../../contexts/DataContext";
import DataSyncNotice from "../common/DataSyncNotice/DataSyncNotice";

function AppLayout() {
  const { collectionStatus, retryCollection } = useAppData();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div
      className={`${styles.appLayout} ${
        isSidebarCollapsed ? styles.sidebarCollapsed : ""
      }`}
    >
      <Sidebar isCollapsed={isSidebarCollapsed} />
      <div className={styles.mainArea}>
        <Navbar onToggleSidebar={toggleSidebar} />
        <main className={styles.pageContent}>
          <DataSyncNotice collectionStatus={collectionStatus} retryCollection={retryCollection} />
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
