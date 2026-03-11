import { render, screen } from "@testing-library/react"
import App from "./App"

describe("App", () => {
  it("renders the login page by default", async () => {
    render(<App />)
    expect(await screen.findByTestId("login-submit-button")).toBeInTheDocument()
  })
})
