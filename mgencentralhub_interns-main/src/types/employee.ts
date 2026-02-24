export interface Feedback {
  month: string;
  rating: number;
  comment: string;
  reviewer: string;
  dateSubmitted: string; // required
}

export interface Employee {
  id: string;
  idNumber: string;
  first_name: string;
  last_name: string;
  email: string;
  
  department: {
    id: number;
    name: string;
  } | null;
  
  position: string;
  status: "active" | "inactive";
  date_hired: string;
  is_favorite: boolean;

  // NEW fields for details modal
  profilePicture?: string; // optional, fallback to default
  feedback?: Feedback[];
  workStatus?: "Clocked In" | "WFH" | "Absent" | string; // optional
}


