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
} from '@mui/material';
import {
  Add,
  MoreVert,
  Edit,
  Delete,
  Hotel,
  People,
  AttachMoney,
  Search,
  FilterList,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import {
  fetchRooms,
  createRoom,
  updateRoom,
  updateRoomStatus,
  deleteRoom,
} from '../store/slices/roomSlice';
import LoadingSpinner from '../components/LoadingSpinner';

const roomSchema = yup.object({
  roomNumber: yup.string().required('Room number is required'),
  roomType: yup.string().required('Room type is required'),
  floor: yup.number().min(1, 'Floor must be at least 1').required('Floor is required'),
  capacity: yup.number().min(1, 'Capacity must be at least 1').required('Capacity is required'),
  basePrice: yup.number().min(0, 'Price must be positive').required('Base price is required'),
  description: yup.string(),
});

interface RoomFormData {
  roomNumber: string;
  roomType: string;
  floor: number;
  capacity: number;
  basePrice: number;
  description?: string;
  amenities?: string[];
}

const Rooms: React.FC = () => {
  const dispatch = useAppDispatch();
  const { rooms, loading } = useAppSelector((state) => state.rooms);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoomFormData>({
    resolver: yupResolver(roomSchema),
    defaultValues: {
      roomNumber: '',
      roomType: '',
      floor: 1,
      capacity: 1,
      basePrice: 0,
      description: '',
      amenities: [],
    },
  });

  useEffect(() => {
    dispatch(fetchRooms({}));
  }, [dispatch]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, room: any) => {
    setAnchorEl(event.currentTarget);
    setSelectedRoom(room);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleOpenDialog = (mode: 'create' | 'edit', room?: any) => {
    setDialogMode(mode);
    if (mode === 'edit' && room) {
      reset({
        roomNumber: room.roomNumber,
        roomType: room.roomType,
        floor: room.floor,
        capacity: room.capacity,
        basePrice: room.basePrice,
        description: room.description || '',
        amenities: room.amenities || [],
      });
      setSelectedRoom(room);
    } else {
      reset({
        roomNumber: '',
        roomType: '',
        floor: 1,
        capacity: 1,
        basePrice: 0,
        description: '',
        amenities: [],
      });
    }
    setOpenDialog(true);
    handleMenuClose();
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedRoom(null);
    reset();
  };

  const onSubmit = async (data: RoomFormData) => {
    try {
      if (dialogMode === 'create') {
        await dispatch(createRoom(data)).unwrap();
      } else if (selectedRoom) {
        await dispatch(updateRoom({ id: selectedRoom._id, roomData: data })).unwrap();
      }
      handleCloseDialog();
      dispatch(fetchRooms({}));
    } catch (error) {
      console.error('Error saving room:', error);
    }
  };

  const handleStatusChange = async (roomId: string, newStatus: string) => {
    try {
      await dispatch(updateRoomStatus({ id: roomId, status: newStatus })).unwrap();
      dispatch(fetchRooms({}));
    } catch (error) {
      console.error('Error updating room status:', error);
    }
    handleMenuClose();
  };

  const handleDeleteRoom = async () => {
    if (selectedRoom) {
      try {
        await dispatch(deleteRoom(selectedRoom._id)).unwrap();
        dispatch(fetchRooms({}));
      } catch (error) {
        console.error('Error deleting room:', error);
      }
    }
    handleMenuClose();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'success';
      case 'occupied':
        return 'primary';
      case 'maintenance':
        return 'warning';
      case 'cleaning':
        return 'info';
      case 'out-of-order':
        return 'error';
      default:
        return 'default';
    }
  };

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch = room.roomNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.roomType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || room.status === statusFilter;
    const matchesType = !typeFilter || room.roomType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  if (loading && rooms.length === 0) {
    return <LoadingSpinner message="Loading rooms..." />;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Room Management
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Manage your lodge rooms and their availability
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog('create')}
          size="large"
        >
          Add Room
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search rooms..."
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
                <SelectMenuItem value="available">Available</SelectMenuItem>
                <SelectMenuItem value="occupied">Occupied</SelectMenuItem>
                <SelectMenuItem value="maintenance">Maintenance</SelectMenuItem>
                <SelectMenuItem value="cleaning">Cleaning</SelectMenuItem>
                <SelectMenuItem value="out-of-order">Out of Order</SelectMenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Room Type</InputLabel>
              <Select
                value={typeFilter}
                label="Room Type"
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <SelectMenuItem value="">All Types</SelectMenuItem>
                <SelectMenuItem value="single">Single</SelectMenuItem>
                <SelectMenuItem value="double">Double</SelectMenuItem>
                <SelectMenuItem value="suite">Suite</SelectMenuItem>
                <SelectMenuItem value="deluxe">Deluxe</SelectMenuItem>
                <SelectMenuItem value="family">Family</SelectMenuItem>
                <SelectMenuItem value="presidential">Presidential</SelectMenuItem>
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
                setStatusFilter('');
                setTypeFilter('');
              }}
            >
              Clear
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Rooms Grid */}
      <Grid container spacing={3}>
        {filteredRooms.map((room) => (
          <Grid item xs={12} sm={6} md={4} key={room._id}>
            <Card sx={{ height: '100%', position: 'relative' }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box>
                    <Typography variant="h6" fontWeight="bold">
                      Room {room.roomNumber}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" textTransform="capitalize">
                      {room.roomType} • Floor {room.floor}
                    </Typography>
                  </Box>
                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, room)}
                  >
                    <MoreVert />
                  </IconButton>
                </Box>

                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <Chip
                    label={room.status}
                    color={getStatusColor(room.status) as any}
                    size="small"
                    sx={{ textTransform: 'capitalize' }}
                  />
                </Box>

                <Box display="flex" alignItems="center" gap={2} mb={2}>
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <People fontSize="small" color="action" />
                    <Typography variant="body2">
                      {room.capacity} guests
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <AttachMoney fontSize="small" color="action" />
                    <Typography variant="body2">
                      Rs.{room.basePrice}/night
                    </Typography>
                  </Box>
                </Box>

                {room.amenities && room.amenities.length > 0 && (
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                      Amenities:
                    </Typography>
                    <Box display="flex" flexWrap="wrap" gap={0.5}>
                      {room.amenities.slice(0, 3).map((amenity) => (
                        <Chip
                          key={amenity}
                          label={amenity}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.7rem' }}
                        />
                      ))}
                      {room.amenities.length > 3 && (
                        <Chip
                          label={`+${room.amenities.length - 3} more`}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.7rem' }}
                        />
                      )}
                    </Box>
                  </Box>
                )}

                {room.description && (
                  <Typography variant="body2" color="text.secondary" mt={2}>
                    {room.description.length > 100
                      ? `${room.description.substring(0, 100)}...`
                      : room.description}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredRooms.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Hotel sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No rooms found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {rooms.length === 0
              ? 'Get started by adding your first room'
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
        <MenuItem onClick={() => handleOpenDialog('edit', selectedRoom)}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          Edit Room
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(selectedRoom?._id, 'available')}>
          Set Available
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(selectedRoom?._id, 'maintenance')}>
          Set Maintenance
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(selectedRoom?._id, 'cleaning')}>
          Set Cleaning
        </MenuItem>
        <MenuItem onClick={handleDeleteRoom} sx={{ color: 'error.main' }}>
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete Room
        </MenuItem>
      </Menu>

      {/* Room Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {dialogMode === 'create' ? 'Add New Room' : 'Edit Room'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="roomNumber"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Room Number"
                      error={!!errors.roomNumber}
                      helperText={errors.roomNumber?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="roomType"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.roomType}>
                      <InputLabel>Room Type</InputLabel>
                      <Select {...field} label="Room Type">
                        <SelectMenuItem value="single">Single</SelectMenuItem>
                        <SelectMenuItem value="double">Double</SelectMenuItem>
                        <SelectMenuItem value="suite">Suite</SelectMenuItem>
                        <SelectMenuItem value="deluxe">Deluxe</SelectMenuItem>
                        <SelectMenuItem value="family">Family</SelectMenuItem>
                        <SelectMenuItem value="presidential">Presidential</SelectMenuItem>
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="floor"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Floor"
                      type="number"
                      error={!!errors.floor}
                      helperText={errors.floor?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="capacity"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Capacity"
                      type="number"
                      error={!!errors.capacity}
                      helperText={errors.capacity?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="basePrice"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Base Price"
                      type="number"
                      error={!!errors.basePrice}
                      helperText={errors.basePrice?.message}
                      InputProps={{
                        startAdornment: <InputAdornment position="start">Rs.</InputAdornment>,
                      }}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Description"
                      multiline
                      rows={3}
                      error={!!errors.description}
                      helperText={errors.description?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {dialogMode === 'create' ? 'Create Room' : 'Update Room'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Rooms;
