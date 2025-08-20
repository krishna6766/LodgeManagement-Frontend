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
  Divider,
} from '@mui/material';
import {
  Add,
  MoreVert,
  Edit,
  CheckCircle,
  ExitToApp,
  Cancel,
  Search,
  FilterList,
  Hotel,
  Person,
  CalendarToday,
  AttachMoney,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import {
  fetchBookings,
  createBooking,
  checkInGuest,
  checkOutGuest,
  cancelBooking,
} from '../store/slices/bookingSlice';
import { fetchRooms } from '../store/slices/roomSlice';
import { fetchGuests } from '../store/slices/guestSlice';
import LoadingSpinner from '../components/LoadingSpinner';

const bookingSchema = yup.object({
  guest: yup.string().required('Guest is required'),
  room: yup.string().required('Room is required'),
  checkInDate: yup.date().required('Check-in date is required'),
  checkOutDate: yup.date().required('Check-out date is required'),
  numberOfGuests: yup.number().min(1).required('Number of guests is required'),
  totalAmount: yup.number().min(0).required('Total amount is required'),
  specialRequests: yup.string(),
});

interface BookingFormData {
  guest: string;
  room: string;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfGuests: number;
  totalAmount: number;
  specialRequests?: string;
  source?: string;
  paymentMethod?: string;
}

const Bookings: React.FC = () => {
  const dispatch = useAppDispatch();
  const { bookings, loading } = useAppSelector((state) => state.bookings);
  const { rooms } = useAppSelector((state) => state.rooms);
  const { guests } = useAppSelector((state) => state.guests);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingFormData>({
    resolver: yupResolver(bookingSchema),
    defaultValues: {
      guest: '',
      room: '',
      checkInDate: new Date(),
      checkOutDate: new Date(),
      numberOfGuests: 1,
      totalAmount: 0,
      specialRequests: '',
      source: 'walk-in',
      paymentMethod: 'cash',
    },
  });

  useEffect(() => {
    dispatch(fetchBookings({}));
    dispatch(fetchRooms({}));
    dispatch(fetchGuests({}));
  }, [dispatch]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, booking: any) => {
    setAnchorEl(event.currentTarget);
    setSelectedBooking(booking);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedBooking(null);
  };

  const handleOpenDialog = () => {
    reset({
      guest: '',
      room: '',
      checkInDate: new Date(),
      checkOutDate: new Date(),
      numberOfGuests: 1,
      totalAmount: 0,
      specialRequests: '',
      source: 'walk-in',
      paymentMethod: 'cash',
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    reset();
  };

  const onSubmit = async (data: BookingFormData) => {
    try {
      await dispatch(createBooking(data)).unwrap();
      handleCloseDialog();
      dispatch(fetchBookings({}));
    } catch (error) {
      console.error('Error creating booking:', error);
    }
  };

  const handleCheckIn = async () => {
    if (selectedBooking) {
      try {
        await dispatch(checkInGuest(selectedBooking._id)).unwrap();
        dispatch(fetchBookings({}));
      } catch (error) {
        console.error('Error checking in guest:', error);
      }
    }
    handleMenuClose();
  };

  const handleCheckOut = async () => {
    if (selectedBooking) {
      try {
        await dispatch(checkOutGuest(selectedBooking._id)).unwrap();
        dispatch(fetchBookings({}));
      } catch (error) {
        console.error('Error checking out guest:', error);
      }
    }
    handleMenuClose();
  };

  const handleCancel = async () => {
    if (selectedBooking) {
      try {
        await dispatch(cancelBooking(selectedBooking._id)).unwrap();
        dispatch(fetchBookings({}));
      } catch (error) {
        console.error('Error cancelling booking:', error);
      }
    }
    handleMenuClose();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'success';
      case 'checked-in':
        return 'primary';
      case 'checked-out':
        return 'info';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch = 
      booking.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.guest.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.guest.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.room.roomNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || booking.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading && bookings.length === 0) {
    return <LoadingSpinner message="Loading bookings..." />;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Booking Management
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Manage reservations and guest bookings
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenDialog}
          size="large"
        >
          New Booking
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search bookings..."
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
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <SelectMenuItem value="">All Status</SelectMenuItem>
                <SelectMenuItem value="pending">Pending</SelectMenuItem>
                <SelectMenuItem value="confirmed">Confirmed</SelectMenuItem>
                <SelectMenuItem value="checked-in">Checked In</SelectMenuItem>
                <SelectMenuItem value="checked-out">Checked Out</SelectMenuItem>
                <SelectMenuItem value="cancelled">Cancelled</SelectMenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<FilterList />}
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('');
              }}
            >
              Clear Filters
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Bookings List */}
      <Grid container spacing={3}>
        {filteredBookings.map((booking) => (
          <Grid item xs={12} key={booking._id}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={3}>
                      <Box display="flex" alignItems="center" gap={2} mb={2}>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          <Person />
                        </Avatar>
                        <Box>
                          <Typography variant="h6" fontWeight="bold">
                            {booking.guest.firstName} {booking.guest.lastName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Booking #{booking.bookingId}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label={booking.status}
                        color={getStatusColor(booking.status) as any}
                        size="small"
                        sx={{ textTransform: 'capitalize' }}
                      />
                    </Grid>

                    <Grid item xs={12} md={2}>
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <Hotel fontSize="small" color="action" />
                        <Typography variant="body2" fontWeight="medium">
                          Room {booking.room.roomNumber}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {booking.room.roomType} • {booking.numberOfGuests} guests
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <CalendarToday fontSize="small" color="action" />
                        <Typography variant="body2" fontWeight="medium">
                          Check-in
                        </Typography>
                      </Box>
                      <Typography variant="body2">
                        {new Date(booking.checkInDate).toLocaleDateString()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Check-out: {new Date(booking.checkOutDate).toLocaleDateString()}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={2}>
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <AttachMoney fontSize="small" color="action" />
                        <Typography variant="body2" fontWeight="medium">
                          Rs.{booking.totalAmount}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        Paid: Rs.{booking.paidAmount}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={2}>
                      <Box display="flex" justifyContent="flex-end">
                        <IconButton
                          onClick={(e) => handleMenuOpen(e, booking)}
                        >
                          <MoreVert />
                        </IconButton>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>

                {booking.specialRequests && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="body2" color="text.secondary">
                      <strong>Special Requests:</strong> {booking.specialRequests}
                    </Typography>
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredBookings.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CalendarToday sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No bookings found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {bookings.length === 0
              ? 'Get started by creating your first booking'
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
        {selectedBooking?.status === 'confirmed' && (
          <MenuItem onClick={handleCheckIn}>
            <CheckCircle fontSize="small" sx={{ mr: 1 }} />
            Check In
          </MenuItem>
        )}
        {selectedBooking?.status === 'checked-in' && (
          <MenuItem onClick={handleCheckOut}>
            <ExitToApp fontSize="small" sx={{ mr: 1 }} />
            Check Out
          </MenuItem>
        )}
        {['pending', 'confirmed'].includes(selectedBooking?.status) && (
          <MenuItem onClick={handleCancel} sx={{ color: 'error.main' }}>
            <Cancel fontSize="small" sx={{ mr: 1 }} />
            Cancel Booking
          </MenuItem>
        )}
      </Menu>

      {/* Booking Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>Create New Booking</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="guest"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.guest}>
                      <InputLabel>Guest</InputLabel>
                      <Select {...field} label="Guest">
                        {guests.map((guest) => (
                          <SelectMenuItem key={guest._id} value={guest._id}>
                            {guest.firstName} {guest.lastName}
                          </SelectMenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="room"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.room}>
                      <InputLabel>Room</InputLabel>
                      <Select {...field} label="Room">
                        {rooms.filter(room => room.status === 'available').map((room) => (
                          <SelectMenuItem key={room._id} value={room._id}>
                            Room {room.roomNumber} - {room.roomType}
                          </SelectMenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="checkInDate"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Check-in Date"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                      value={field.value ? field.value.toISOString().split('T')[0] : ''}
                      onChange={(e) => field.onChange(new Date(e.target.value))}
                      error={!!errors.checkInDate}
                      helperText={errors.checkInDate?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="checkOutDate"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Check-out Date"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                      value={field.value ? field.value.toISOString().split('T')[0] : ''}
                      onChange={(e) => field.onChange(new Date(e.target.value))}
                      error={!!errors.checkOutDate}
                      helperText={errors.checkOutDate?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="numberOfGuests"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Number of Guests"
                      type="number"
                      error={!!errors.numberOfGuests}
                      helperText={errors.numberOfGuests?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="totalAmount"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Total Amount"
                      type="number"
                      error={!!errors.totalAmount}
                      helperText={errors.totalAmount?.message}
                      InputProps={{
                        startAdornment: <InputAdornment position="start">Rs.</InputAdornment>,
                      }}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="specialRequests"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Special Requests"
                      multiline
                      rows={3}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              Create Booking
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Bookings;
