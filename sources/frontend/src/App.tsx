import {Navigate, Route, Routes} from 'react-router-dom';
import {AppLayout} from './components/layout';
import {EmptyState, PageHeader, Panel} from './components/ui';
import {ProjectDetailPage, ProjectsPage, ScanHistoryPage} from './pages/projects';
import {CreateScanPage} from './pages/create-scan';
import {ToolsPage} from './pages/tools';
import {ScanLayout, ScanOverviewPage} from './pages/scan';
import {AssetDetailPage, ScanAssetsPage} from './pages/assets';
import {ComparisonPage} from './pages/comparison';
import {ReportsPage} from './pages/reports';

export function App() {
  return <Routes><Route element={<AppLayout/>}>
    <Route index element={<Navigate to="/projects" replace/>}/>
    <Route path="projects" element={<ProjectsPage/>}/>
    <Route path="projects/:projectId" element={<ProjectDetailPage/>}/>
    <Route path="projects/:projectId/scans/new" element={<CreateScanPage/>}/>
    <Route path="scans" element={<ScanHistoryPage/>}/>
    <Route path="tools" element={<ToolsPage/>}/>
    <Route path="scans/:scanId" element={<ScanLayout/>}>
      <Route index element={<ScanOverviewPage/>}/><Route path="assets" element={<ScanAssetsPage/>}/>
      <Route path="assets/:assetId" element={<AssetDetailPage/>}/><Route path="comparison" element={<ComparisonPage/>}/>
      <Route path="reports" element={<ReportsPage/>}/>
    </Route>
    <Route path="*" element={<><PageHeader eyebrow="WORKSPACE" title="Không tìm thấy trang"/><Panel><EmptyState title="Đường dẫn không tồn tại" description="Kiểm tra lại URL hoặc chọn Projects trong thanh điều hướng."/></Panel></>}/>
  </Route></Routes>;
}
