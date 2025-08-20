import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem as SelectMenuItem,
  Paper,
  InputAdornment,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
} from '@mui/material';
import {
  Add,
  MoreVert,
  Edit,
  Delete,
  Group,
  Search,
  FilterList,
  Email,
  Phone,
  Badge,
  Lock,
  PersonOff,
  PersonAdd,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { staffAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const staffSchema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  role: yup.string().required('Role is required'),
  phone: yup.string(),
});

interface StaffFormData {
  name: string;
  email: string;
  password: string;
  role: string;
  phone?: string;
}

interface StaffMember {
  _id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

const Staff: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StaffFormData>({
    resolver: yupResolver(staffSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: '',
      phone: '',
    },
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const response = await staffAPI.getStaff();
      setStaff(response.data.staff);
    } catch (error) {
      console.error('Error fetching staff:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, staffMember: StaffMember) => {
    setAnchorEl(event.currentTarget);
    setSelectedStaff(staffMember);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedStaff(null);
  };

  const handleOpenDialog = (mode: 'create' | 'edit', staffMember?: StaffMember) => {
    setDialogMode(mode);
    if (mode === 'edit' && staffMember) {
      reset({
        name: staffMember.name,
        email: staffMember.email,
        password: '', // Don't pre-fill password for security
        role: staffMember.role,
        phone: staffMember.phone || '',
      });
      setSelectedStaff(staffMember);
    } else {
      reset({
        name: '',
        email: '',
        password: '',
        role: '',
        phone: '',
      });
    }
    setOpenDialog(true);
    handleMenuClose();
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedStaff(null);
    reset();
  };

  const onSubmit = async (data: StaffFormData) => {
    try {
      if (dialogMode === 'create') {
        await staffAPI.createStaff(data);
      } else if (selectedStaff) {
        const { password, ...updateData } = data; // Don't update password in edit mode
        await staffAPI.updateStaff(selectedStaff._id, updateData);
      }
      handleCloseDialog();
      fetchStaff();
    } catch (error) {
      console.error('Error saving staff:', error);
    }
  };

  const handleToggleStatus = async () => {
    if (selectedStaff) {
      try {
        await staffAPI.toggleStaffStatus(selectedStaff._id);
        fetchStaff();
      } catch (error) {
        console.error('Error toggling staff status:', error);
      }
    }
    handleMenuClose();
  };

  const handleResetPassword = async () => {
    if (selectedStaff) {
      const newPassword = prompt('Enter new password (minimum 6 characters):');
      if (newPassword && newPassword.length >= 6) {
        try {
          await staffAPI.resetPassword(selectedStaff._id, newPassword);
          alert('Password reset successfully');
        } catch (error) {
          console.error('Error resetting password:', error);
          alert('Error resetting password');
        }
      } else if (newPassword) {
        alert('Password must be at least 6 characters long');
      }
    }
    handleMenuClose();
  };

  const handleDeleteStaff = async () => {
    if (selectedStaff && window.confirm(`Are you sure you want to delete ${selectedStaff.name}?`)) {
      try {
        await staffAPI.deleteStaff(selectedStaff._id);
        fetchStaff();
      } catch (error) {
        console.error('Error deleting staff:', error);
      }
    }
    handleMenuClose();
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'error';
      case 'manager':
        return 'warning';
      case 'staff':
        return 'primary';
      case 'receptionist':
        return 'info';
      default:
        return 'default';
    }
  };

  const filteredStaff = staff.filter((member) => {
    const matchesSearch = 
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = !roleFilter || member.role === roleFilter;
    const matchesStatus = !statusFilter || 
      (statusFilter === 'active' && member.isActive) ||
      (statusFilter === 'inactive' && !member.isActive);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Check if current user has admin privileges
  const isAdmin = user?.role === 'admin';
  const isManagerOrAdmin = user?.role === 'admin' || user?.role === 'manager';

  if (!isManagerOrAdmin) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Group sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Access Denied
          </Typography>
          <Typography variant="body2" color="text.secondary">
            You don't have permission to view staff management.
          </Typography>
        </Paper>
      </Box>
    );
  }

  if (loading && staff.length === 0) {
    return <LoadingSpinner message="Loading staff..." />;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Staff Management
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Manage your lodge staff and their permissions
          </Typography>
        </Box>
        {isAdmin && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog('create')}
            size="large"
          >
            Add Staff
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search staff..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={roleFilter}
                label="Role"
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <SelectMenuItem value="">All Roles</SelectMenuItem>
                <SelectMenuItem value="admin">Admin</SelectMenuItem>
                <SelectMenuItem value="manager">Manager</SelectMenuItem>
                <SelectMenuItem value="staff">Staff</SelectMenuItem>
                <SelectMenuItem value="receptionist">Receptionist</SelectMenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <SelectMenuItem value="">All Status</SelectMenuItem>
                <SelectMenuItem value="active">Active</SelectMenuItem>
                <SelectMenuItem value="inactive">Inactive</SelectMenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<FilterList />}
              onClick={() => {
                setSearchTerm('');
                setRoleFilter('');
                setStatusFilter('');
              }}
            >
              Clear
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Staff List */}
      <Grid container spacing={3}>
        {filteredStaff.map((member) => (
          <Grid item xs={12} md={6} lg={4} key={member._id}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
                      {member.name.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        {member.name}
                      </Typography>
                      <Box display="flex" gap={1} mt={0.5}>
                        <Chip
                          label={member.role}
                          size="small"
                          color={getRoleColor(member.role) as any}
                          variant="outlined"
                          sx={{ textTransform: 'capitalize' }}
                        />
                        <Chip
                          label={member.isActive ? 'Active' : 'Inactive'}
                          size="small"
                          color={member.isActive ? 'success' : 'default'}
                          variant="outlined"
                        />
                      </Box>
                    </Box>
                  </Box>
                  {isAdmin && (
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, member)}
                    >
                      <MoreVert />
                    </IconButton>
                  )}
                </Box>

                <List dense>
                  <ListItem disablePadding>
                    <ListItemAvatar>
                      <Avatar sx={{ width: 24, height: 24, bgcolor: 'transparent' }}>
                        <Email fontSize="small" color="action" />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={member.email}
                      primaryTypographyProps={{ variant: 'body2' }}
                    />
                  </ListItem>
                  {member.phone && (
                    <ListItem disablePadding>
                      <ListItemAvatar>
                        <Avatar sx={{ width: 24, height: 24, bgcolor: 'transparent' }}>
                          <Phone fontSize="small" color="action" />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={member.phone}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  )}
                </List>

                <Box mt={2} pt={2} borderTop={1} borderColor="divider">
                  <Typography variant="caption" color="text.secondary" display="block">
                    Member since: {new Date(member.createdAt).toLocaleDateString()}
                  </Typography>
                  {member.lastLogin && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      Last login: {new Date(member.lastLogin).toLocaleDateString()}
                    </Typography>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredStaff.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Group sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No staff members found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {staff.length === 0
              ? 'Get started by adding your first staff member'
              : 'Try adjusting your search filters'}
          </Typography>
        </Paper>
      )}

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleOpenDialog('edit', selectedStaff || undefined)}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          Edit Staff
        </MenuItem>
        <MenuItem onClick={handleToggleStatus}>
          {selectedStaff?.isActive ? (
            <>
              <PersonOff fontSize="small" sx={{ mr: 1 }} />
              Deactivate
            </>
          ) : (
            <>
              <PersonAdd fontSize="small" sx={{ mr: 1 }} />
              Activate
            </>
          )}
        </MenuItem>
        <MenuItem onClick={handleResetPassword}>
          <Lock fontSize="small" sx={{ mr: 1 }} />
          Reset Password
        </MenuItem>
        <MenuItem onClick={handleDeleteStaff} sx={{ color: 'error.main' }}>
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete Staff
        </MenuItem>
      </Menu>

      {/* Staff Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogMode === 'create' ? 'Add New Staff Member' : 'Edit Staff Member'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Full Name"
                      error={!!errors.name}
                      helperText={errors.name?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Email"
                      type="email"
                      error={!!errors.email}
                      helperText={errors.email?.message}
                    />
                  )}
                />
              </Grid>
              {dialogMode === 'create' && (
                <Grid item xs={12}>
                  <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Password"
                        type="password"
                        error={!!errors.password}
                        helperText={errors.password?.message}
                      />
                    )}
                  />
                </Grid>
              )}
              <Grid item xs={12}>
                <Controller
                  name="role"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.role}>
                      <InputLabel>Role</InputLabel>
                      <Select {...field} label="Role">
                        <SelectMenuItem value="admin">Admin</SelectMenuItem>
                        <SelectMenuItem value="manager">Manager</SelectMenuItem>
                        <SelectMenuItem value="staff">Staff</SelectMenuItem>
                        <SelectMenuItem value="receptionist">Receptionist</SelectMenuItem>
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Phone (Optional)"
                    />
                  )}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {dialogMode === 'create' ? 'Create Staff' : 'Update Staff'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Staff;
