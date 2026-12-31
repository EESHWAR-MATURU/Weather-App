import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import App from "./App.jsx";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("searches a city and displays current weather and hourly forecast", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [
          {
            name: "London",
            country: "United Kingdom",
            latitude: 51.5,
            longitude: -0.12,
          },
        ],
      }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        current: {
          time: "2026-12-31T12:00",
          temperature_2m: 8.4,
          weather_code: 3,
        },
        hourly: {
          time: ["2026-12-31T12:00", "2026-12-31T13:00"],
          temperature_2m: [8.4, 9.3],
          weather_code: [3, 2],
        },
      }),
    });
  vi.stubGlobal("fetch", fetchMock);

  render(<App />);
  fireEvent.change(screen.getByPlaceholderText("Enter city"), {
    target: { value: "London" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));

  await waitFor(() => {
    expect(screen.getByText("City: London, United Kingdom")).toBeInTheDocument();
  });
  expect(screen.getByText("Description: Overcast")).toBeInTheDocument();
  expect(screen.getByText("Temperature: 8°C")).toBeInTheDocument();
  expect(screen.getByText("24-Hour Forecast")).toBeInTheDocument();
  expect(screen.getByText("12:00")).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
