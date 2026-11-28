import { describe, expect, it } from "vitest";

import {
  buildBookingInsert,
  buildTripInsert,
  canBookTrips,
  canCreateBooking,
  canPublishTrips,
} from "@/lib/trips-query";

describe("Mini Trips account and booking rules", () => {
  it("allows trip publishing only for driver profiles", () => {
    expect(canPublishTrips("driver")).toBe(true);
    expect(canPublishTrips("passenger")).toBe(false);
  });

  it("allows seat booking only for passenger profiles", () => {
    expect(canBookTrips("passenger")).toBe(true);
    expect(canBookTrips("driver")).toBe(false);
  });

  it("blocks a second booking when one already exists", () => {
    expect(canCreateBooking("booking-123")).toBe(false);
    expect(canCreateBooking(null)).toBe(true);
  });

  it("publishes a trip under the signed-in driver's id", () => {
    expect(
      buildTripInsert("driver-123", {
        fromCity: "Northport",
        toCity: "Lakeview",
        departAt: "2030-06-15T08:30:00.000Z",
        seatsTotal: 3,
        price: 25,
        notes: "",
      }),
    ).toEqual({
      driver_id: "driver-123",
      from_city: "Northport",
      to_city: "Lakeview",
      depart_at: "2030-06-15T08:30:00.000Z",
      seats_total: 3,
      price: 25,
      notes: null,
    });
  });

  it("creates one seat for the signed-in passenger on the selected trip", () => {
    expect(buildBookingInsert("passenger-456", "trip-789")).toEqual({
      passenger_id: "passenger-456",
      trip_id: "trip-789",
      seats: 1,
    });
  });
});