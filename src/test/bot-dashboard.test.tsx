import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BotDashboard } from "@/components/BotDashboard";
import { LangProvider } from "@/lib/i18n";

describe("Trading Bot dashboard", () => {
  it("renders honest integration and live-trading safety states", () => {
    render(
      <LangProvider>
        <BotDashboard />
      </LangProvider>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "MUHPIPS Trading Bot" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Integration in development")).toBeInTheDocument();
    expect(screen.getByText("Not connected")).toBeInTheDocument();
    expect(screen.getByText("Not deployed")).toBeInTheDocument();
    expect(screen.getByText("Build pending")).toBeInTheDocument();
    expect(screen.getByText("Demo-only")).toBeInTheDocument();
    expect(screen.getAllByText("Disabled").length).toBeGreaterThan(0);
    expect(screen.getByText("Real-account execution blocked")).toBeInTheDocument();
    expect(screen.getByText("0.5% maximum design policy")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("keeps every trading control disabled and labels its availability", () => {
    render(
      <LangProvider>
        <BotDashboard />
      </LangProvider>,
    );

    expect(screen.getByRole("button", { name: "Connect MT5" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Start bot" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Pause entries" })).toBeDisabled();
    expect(screen.getByText("Available after EA/API release")).toBeInTheDocument();
  });
});
