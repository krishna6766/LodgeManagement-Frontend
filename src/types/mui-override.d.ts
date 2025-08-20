// Material-UI Grid component type override for v7 compatibility
declare module '@mui/material/Grid' {
  interface GridProps {
    item?: boolean;
    container?: boolean;
    xs?: boolean | number;
    sm?: boolean | number;
    md?: boolean | number;
    lg?: boolean | number;
    xl?: boolean | number;
    spacing?: number;
    direction?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
    justifyContent?: string;
    alignItems?: string;
    wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  }
}

// React Hook Form type declarations
declare module 'react-hook-form' {
  export interface FieldValues {
    [key: string]: any;
  }
  
  export interface UseFormReturn<TFieldValues extends FieldValues = FieldValues> {
    register: any;
    handleSubmit: any;
    formState: {
      errors: any;
      isSubmitting: boolean;
      isValid: boolean;
    };
    reset: (values?: any) => void;
    setValue: (name: string, value: any) => void;
    getValues: () => TFieldValues;
    watch: (name?: string | string[]) => any;
    control: any;
  }
  
  export function useForm<TFieldValues extends FieldValues = FieldValues>(options?: any): UseFormReturn<TFieldValues>;
  
  export interface ControllerProps {
    name: string;
    control: any;
    render: ({ field, fieldState }: any) => React.ReactElement;
    rules?: any;
  }
  
  export const Controller: React.FC<ControllerProps>;
  
  export type SubmitHandler<TFieldValues extends FieldValues> = (data: TFieldValues) => void | Promise<void>;
}

// Staff form data interface extension
interface StaffFormData {
  name: string;
  email: string;
  password: string;
  role: string;
  phone?: string;
}

// Guest form data interface extension
interface GuestFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  idType: string;
  idNumber: string;
  dateOfBirth?: Date | null;
  nationality?: string;
}

// Room form data interface extension
interface RoomFormData {
  roomNumber: string;
  roomType: string;
  floor: number;
  capacity: number;
  basePrice: number;
  description?: string;
}

// Booking form data interface extension
interface BookingFormData {
  guest: string;
  room: string;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfGuests: number;
  totalAmount: number;
  specialRequests?: string;
}
