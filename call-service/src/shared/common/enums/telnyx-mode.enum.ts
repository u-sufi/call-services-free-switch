/**
 * Telnyx Mode Enum
 * Determines how the project uses Telnyx services
 */
export enum TelnyxMode {
  /** Project provides their own Telnyx credentials */
  OWN = 'own',
  
  /** Project rents Telnyx numbers from the platform */
  RENTED = 'rented',
}

