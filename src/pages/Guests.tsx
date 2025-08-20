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
  People,
  Search,
  FilterList,
  Star,
  Block,
  Phone,
  Email,
  LocationOn,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import {
  fetchGuests,
  createGuest,
  updateGuest,
  toggleVipStatus,
  toggleBlacklist,
  deleteGuest,
} from '../store/slices/guestSlice';
import LoadingSpinner from '../components/LoadingSpinner';

const guestSchema = yup.object({
  firstName: yup.string().required('First name is required'),
  lastName: yup.string().required('Last name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone: yup.string().required('Phone is required'),
  idType: yup.string().required('ID type is required'),
  idNumber: yup.string().required('ID number is required'),
  dateOfBirth: yup.date().nullable(),
  nationality: yup.string(),
});

interface GuestFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  idType: string;
  idNumber: string;
  dateOfBirth?: Date;
  nationality?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
}

const Guests: React.FC = () => {
  const dispatch = useAppDispatch();
  const { guests, loading } = useAppSelector((state) => state.guests);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedGuest, setSelectedGuest] = useState<any>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [searchTerm, setSearchTerm] = useState('');
  const [vipFilter, setVipFilter] = useState('');
  const [blacklistFilter, setBlacklistFilter] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GuestFormData>({
    resolver: yupResolver(guestSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      idType: '',
      idNumber: '',
      nationality: '',
      address: {},
    },
  });

  useEffect(() => {
    dispatch(fetchGuests({}));
  }, [dispatch]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, guest: any) => {
    setAnchorEl(event.currentTarget);
    setSelectedGuest(guest);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedGuest(null);
  };

  const handleOpenDialog = (mode: 'create' | 'edit', guest?: any) => {
    setDialogMode(mode);
    if (mode === 'edit' && guest) {
      reset({
        firstName: guest.firstName,
        lastName: guest.lastName,
        email: guest.email,
        phone: guest.phone,
        idType: guest.idType,
        idNumber: guest.idNumber,
        dateOfBirth: guest.dateOfBirth ? new Date(guest.dateOfBirth) : undefined,
        nationality: guest.nationality || '',
        address: guest.address || {},
      });
      setSelectedGuest(guest);
    } else {
      reset({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        idType: '',
        idNumber: '',
        nationality: '',
        address: {},
      });
    }
    setOpenDialog(true);
    handleMenuClose();
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedGuest(null);
    reset();
  };

  const onSubmit = async (data: GuestFormData) => {
    try {
      if (dialogMode === 'create') {
        await dispatch(createGuest(data)).unwrap();
      } else if (selectedGuest) {
        await dispatch(updateGuest({ id: selectedGuest._id, guestData: data })).unwrap();
      }
      handleCloseDialog();
      dispatch(fetchGuests({}));
    } catch (error) {
      console.error('Error saving guest:', error);
    }
  };

  const handleToggleVip = async () => {
    if (selectedGuest) {
      try {
        await dispatch(toggleVipStatus(selectedGuest._id)).unwrap();
        dispatch(fetchGuests({}));
      } catch (error) {
        console.error('Error toggling VIP status:', error);
      }
    }
    handleMenuClose();
  };

  const handleToggleBlacklist = async () => {
    if (selectedGuest) {
      try {
        await dispatch(toggleBlacklist({ id: selectedGuest._id })).unwrap();
        dispatch(fetchGuests({}));
      } catch (error) {
        console.error('Error toggling blacklist:', error);
      }
    }
    handleMenuClose();
  };

  const handleDeleteGuest = async () => {
    if (selectedGuest) {
      try {
        await dispatch(deleteGuest(selectedGuest._id)).unwrap();
        dispatch(fetchGuests({}));
      } catch (error) {
        console.error('Error deleting guest:', error);
      }
    }
    handleMenuClose();
  };

  const filteredGuests = guests.filter((guest) => {
    const matchesSearch = 
      guest.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guest.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guest.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guest.phone.includes(searchTerm);
    
    const matchesVip = !vipFilter || 
      (vipFilter === 'true' && guest.vipStatus) ||
      (vipFilter === 'false' && !guest.vipStatus);
    
    const matchesBlacklist = !blacklistFilter ||
      (blacklistFilter === 'true' && guest.blacklisted) ||
      (blacklistFilter === 'false' && !guest.blacklisted);
    
    return matchesSearch && matchesVip && matchesBlacklist;
  });

  if (loading && guests.length === 0) {
    return <LoadingSpinner message="Loading guests..." />;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Guest Management
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Manage your lodge guests and their information
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog('create')}
          size="large"
        >
          Add Guest
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search guests..."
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
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>VIP Status</InputLabel>
              <Select
                value={vipFilter}
                label="VIP Status"
                onChange={(e) => setVipFilter(e.target.value)}
              >
                <SelectMenuItem value="">All</SelectMenuItem>
                <SelectMenuItem value="true">VIP</SelectMenuItem>
                <SelectMenuItem value="false">Regular</SelectMenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={blacklistFilter}
                label="Status"
                onChange={(e) => setBlacklistFilter(e.target.value)}
              >
                <SelectMenuItem value="">All</SelectMenuItem>
                <SelectMenuItem value="false">Active</SelectMenuItem>
                <SelectMenuItem value="true">Blacklisted</SelectMenuItem>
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
                setVipFilter('');
                setBlacklistFilter('');
              }}
            >
              Clear
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Guests List */}
      <Grid container spacing={3}>
        {filteredGuests.map((guest) => (
          <Grid item xs={12} md={6} lg={4} key={guest._id}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
                      {guest.firstName.charAt(0)}{guest.lastName.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        {guest.firstName} {guest.lastName}
                      </Typography>
                      <Box display="flex" gap={1} mt={0.5}>
                        {guest.vipStatus && (
                          <Chip
                            icon={<Star />}
                            label="VIP"
                            size="small"
                            color="warning"
                            variant="outlined"
                          />
                        )}
                        {guest.blacklisted && (
                          <Chip
                            icon={<Block />}
                            label="Blacklisted"
                            size="small"
                            color="error"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </Box>
                  </Box>
                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, guest)}
                  >
                    <MoreVert />
                  </IconButton>
                </Box>

                <List dense>
                  <ListItem disablePadding>
                    <ListItemAvatar>
                      <Avatar sx={{ width: 24, height: 24, bgcolor: 'transparent' }}>
                        <Email fontSize="small" color="action" />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={guest.email}
                      primaryTypographyProps={{ variant: 'body2' }}
                    />
                  </ListItem>
                  <ListItem disablePadding>
                    <ListItemAvatar>
                      <Avatar sx={{ width: 24, height: 24, bgcolor: 'transparent' }}>
                        <Phone fontSize="small" color="action" />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={guest.phone}
                      primaryTypographyProps={{ variant: 'body2' }}
                    />
                  </ListItem>
                  {guest.nationality && (
                    <ListItem disablePadding>
                      <ListItemAvatar>
                        <Avatar sx={{ width: 24, height: 24, bgcolor: 'transparent' }}>
                          <LocationOn fontSize="small" color="action" />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={guest.nationality}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  )}
                </List>

                <Box mt={2} pt={2} borderTop={1} borderColor="divider">
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Total Stays
                      </Typography>
                      <Typography variant="h6" fontWeight="bold">
                        {guest.totalStays}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Total Spent
                      </Typography>
                      <Typography variant="h6" fontWeight="bold">
                        Rs.{guest.totalSpent.toLocaleString()}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredGuests.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <People sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No guests found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {guests.length === 0
              ? 'Get started by adding your first guest'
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
        <MenuItem onClick={() => handleOpenDialog('edit', selectedGuest)}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          Edit Guest
        </MenuItem>
        <MenuItem onClick={handleToggleVip}>
          <Star fontSize="small" sx={{ mr: 1 }} />
          {selectedGuest?.vipStatus ? 'Remove VIP' : 'Make VIP'}
        </MenuItem>
        <MenuItem onClick={handleToggleBlacklist}>
          <Block fontSize="small" sx={{ mr: 1 }} />
          {selectedGuest?.blacklisted ? 'Remove from Blacklist' : 'Add to Blacklist'}
        </MenuItem>
        <MenuItem onClick={handleDeleteGuest} sx={{ color: 'error.main' }}>
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete Guest
        </MenuItem>
      </Menu>

      {/* Guest Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {dialogMode === 'create' ? 'Add New Guest' : 'Edit Guest'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="firstName"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="First Name"
                      error={!!errors.firstName}
                      helperText={errors.firstName?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="lastName"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Last Name"
                      error={!!errors.lastName}
                      helperText={errors.lastName?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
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
              <Grid item xs={12} sm={6}>
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Phone"
                      error={!!errors.phone}
                      helperText={errors.phone?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="idType"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.idType}>
                      <InputLabel>ID Type</InputLabel>
                      <Select {...field} label="ID Type">
                        <SelectMenuItem value="passport">Passport</SelectMenuItem>
                        <SelectMenuItem value="driving_license">Driving License</SelectMenuItem>
                        <SelectMenuItem value="national_id">National ID</SelectMenuItem>
                        <SelectMenuItem value="Aadhar">Aadhar</SelectMenuItem>
                        <SelectMenuItem value="other">Other</SelectMenuItem>
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="idNumber"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="ID Number"
                      error={!!errors.idNumber}
                      helperText={errors.idNumber?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="dateOfBirth"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Date of Birth"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                      value={field.value ? field.value.toISOString().split('T')[0] : ''}
                      onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="nationality"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Nationality"
                    />
                  )}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {dialogMode === 'create' ? 'Create Guest' : 'Update Guest'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Guests;
