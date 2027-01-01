import {DemoDashboardGateway} from './demo-gateway';
import {HttpDashboardGateway} from './api-gateway';
import type {DashboardGateway} from './types';

// Chọn adapter tường minh; API lỗi không tự đổi sang dữ liệu demo.
export const gateway: DashboardGateway = import.meta.env.VITE_DATA_SOURCE === 'api'
  ? new HttpDashboardGateway() : new DemoDashboardGateway();
