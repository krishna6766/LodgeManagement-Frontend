import React, { useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  Hotel,
  People,
  BookOnline,
  AttachMoney,
  TrendingUp,
  CheckCircle,
  Cancel,
  Schedule,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import {
  fetchDashboardStats,
  fetchRecentActivities,
  fetchOccupancyChart,
  fetchRevenueChart,
} from '../store/slices/dashboardSlice';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactElement;
  color: string;
  trend?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  color,
  trend,
}) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography color="text.secondary" gutterBottom variant="h6">
            {title}
          </Typography>
          <Typography variant="h4" component="div" fontWeight="bold">
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
          {trend && (
            <Box display="flex" alignItems="center" mt={1}>
              <TrendingUp sx={{ fontSize: 16, color: 'success.main', mr: 0.5 }} />
              <Typography variant="caption" color="success.main">
                {trend}
              </Typography>
            </Box>
          )}
        </Box>
        <Avatar
          sx={{
            bgcolor: color,
            width: 56,
            height: 56,
          }}
        >
          {icon}
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { stats, activities, loading } = useAppSelector((state) => state.dashboard);

  // Use a ref to track if data has been loaded
  const hasFetchedRef = React.useRef(false);

  useEffect(() => {
    // Only fetch data if it hasn't been loaded yet
    if (!hasFetchedRef.current) {
      const fetchData = async () => {
        try {
          await Promise.all([
            dispatch(fetchDashboardStats()),
            dispatch(fetchRecentActivities()),
            dispatch(fetchOccupancyChart(7)),
            dispatch(fetchRevenueChart(6))
          ]);
          hasFetchedRef.current = true;
        } catch (error) {
          console.error('Error fetching dashboard data:', error);
        }
      };
      
      fetchData();
    }
  }, [dispatch]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'checked-in':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'checked-in':
        return <CheckCircle />;
      case 'pending':
        return <Schedule />;
      case 'cancelled':
        return <Cancel />;
      default:
        return <BookOnline />;
    }
  };

  if (loading) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          Dashboard
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Dashboard
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Welcome back! Here's what's happening at your lodge today.
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Rooms"
            value={stats?.rooms.total || 0}
            subtitle={`${stats?.rooms.occupancyRate || 0}% occupied`}
            icon={<Hotel />}
            color="primary.main"
            trend="+2.5% from last month"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today's Check-ins"
            value={stats?.bookings.todayCheckIns || 0}
            subtitle={`${stats?.bookings.todayCheckOuts || 0} check-outs`}
            icon={<BookOnline />}
            color="info.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Guests"
            value={stats?.guests.total || 0}
            subtitle={`${stats?.guests.vip || 0} VIP guests`}
            icon={<People />}
            color="success.main"
            trend="+12% from last month"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Monthly Revenue"
            value={`Rs.${stats?.revenue.monthly?.toLocaleString() || 0}`}
            subtitle={`Rs.${stats?.revenue.pending?.toLocaleString() || 0} pending`}
            icon={<AttachMoney />}
            color="warning.main"
            trend="+8.2% from last month"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Room Status Overview */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Room Status Overview
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2">Available</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {stats?.rooms.available || 0}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={
                    stats?.rooms.total
                      ? ((stats.rooms.available / stats.rooms.total) * 100)
                      : 0
                  }
                  sx={{ mb: 2, height: 8, borderRadius: 4 }}
                  color="success"
                />

                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2">Occupied</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {stats?.rooms.occupied || 0}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={
                    stats?.rooms.total
                      ? ((stats.rooms.occupied / stats.rooms.total) * 100)
                      : 0
                  }
                  sx={{ mb: 2, height: 8, borderRadius: 4 }}
                  color="primary"
                />

                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2">Maintenance</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {stats?.rooms.maintenance || 0}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={
                    stats?.rooms.total
                      ? ((stats.rooms.maintenance / stats.rooms.total) * 100)
                      : 0
                  }
                  sx={{ height: 8, borderRadius: 4 }}
                  color="warning"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activities */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Recent Activities
              </Typography>
              <List>
                {activities.slice(0, 5).map((activity, index) => (
                  <ListItem key={activity.id} divider={index < 4}>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: `${getStatusColor(activity.status)}.main` }}>
                        {getStatusIcon(activity.status)}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={activity.action}
                      secondary={
                        <Box>
                          <Typography variant="body2" component="span">
                            {activity.description}
                          </Typography>
                          <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                            <Chip
                              label={activity.status}
                              size="small"
                              color={getStatusColor(activity.status) as any}
                              variant="outlined"
                            />
                            <Typography variant="caption" color="text.secondary">
                              by {activity.user} • {new Date(activity.timestamp).toLocaleTimeString()}
                            </Typography>
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Stats */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Quick Statistics
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="primary.main" fontWeight="bold">
                    {stats?.rooms.occupancyRate || 0}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Occupancy Rate
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="success.main" fontWeight="bold">
                    {stats?.bookings.pending || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pending Bookings
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="info.main" fontWeight="bold">
                    {stats?.guests.vip || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    VIP Guests
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="warning.main" fontWeight="bold">
                    Rs.{stats?.revenue.paid?.toLocaleString() || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Revenue Collected
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
