/**
 * Real photography supplied by the practice (Dr. Taniya Habib and her clinic
 * in Islamabad). Files live in public/images/clinic, resized for the web.
 *
 * The two treatment photos show patients; the practice supplied them for
 * the website and is responsible for those patients' consent.
 */

export type ClinicPhoto = {
  src: string;
  alt: string;
  /** Intrinsic size of the file, so next/image can reserve the space. */
  width: number;
  height: number;
};

function photo(file: string, alt: string, width: number, height: number): ClinicPhoto {
  return { src: `/images/clinic/${file}`, alt, width, height };
}

export const doctorPortrait = photo(
  "doctor-portrait.webp",
  "Dr. Taniya Habib seated in the clinic lounge",
  1067,
  1600
);

export const doctorPortraitClose = photo(
  "doctor-portrait-close.webp",
  "Dr. Taniya Habib",
  1064,
  1600
);

export const doctorSofaSide = photo(
  "doctor-sofa-side.webp",
  "Dr. Taniya Habib in the clinic lounge",
  1067,
  1600
);

export const doctorStanding = photo(
  "doctor-standing.webp",
  "Dr. Taniya Habib in the clinic reception",
  1067,
  1600
);

export const doctorDesk = photo(
  "doctor-desk.webp",
  "Dr. Taniya Habib at her consultation desk",
  1067,
  1600
);

export const doctorDeskTablet = photo(
  "doctor-desk-tablet.webp",
  "Dr. Taniya Habib reviewing a treatment plan at her desk",
  1070,
  1600
);

export const doctorOffice = photo(
  "doctor-office.webp",
  "Dr. Taniya Habib in her consultation room",
  1064,
  1600
);

export const doctorCoffee = photo(
  "doctor-coffee.webp",
  "Dr. Taniya Habib taking a break between appointments",
  1042,
  1600
);

export const clinicReception = photo(
  "clinic-reception.webp",
  "The clinic reception desk",
  1067,
  1600
);

export const clinicFrontDesk = photo(
  "clinic-front-desk.webp",
  "Dr. Taniya Habib with a team member at the front desk",
  1066,
  1600
);

export const clinicDental = photo(
  "clinic-dental.webp",
  "Dr. Taniya Habib in the dental treatment room",
  1067,
  1600
);

export const doctorConsultation = photo(
  "doctor-consultation.webp",
  "Dr. Taniya Habib during a facial consultation",
  1067,
  1600
);

export const treatmentInjectable = photo(
  "treatment-injectable.webp",
  "Dr. Taniya Habib performing an injectable treatment",
  1068,
  1600
);

export const treatmentRoom = photo(
  "treatment-room.webp",
  "Dr. Taniya Habib treating a patient in the aesthetic treatment room",
  1067,
  1600
);

/** Home page strip: the five photos not used elsewhere, plus the dental room. */
export const homeGallery: ClinicPhoto[] = [
  doctorStanding,
  doctorOffice,
  doctorSofaSide,
  clinicDental,
  doctorDesk,
  treatmentInjectable,
  doctorCoffee,
];

/** About page: every supplied photo the practice has cleared for the site. */
export const aboutGallery: ClinicPhoto[] = [
  doctorPortrait,
  clinicReception,
  doctorStanding,
  doctorConsultation,
  doctorOffice,
  doctorSofaSide,
  clinicDental,
  doctorDesk,
  treatmentInjectable,
  clinicFrontDesk,
  treatmentRoom,
  doctorCoffee,
  doctorDeskTablet,
  doctorPortraitClose,
];
