import { fireEvent, render, screen } from "@testing-library/react";
import ChangeSeatMap from "./index";

const seatMap = { seats: ["1", "2", "3", "4", "5", "6"], layout: [1, 2] };

const renderMap = (props = {}) => {
  const onToggle = jest.fn();
  const onFull = jest.fn();
  render(
    <ChangeSeatMap
      seatMap={seatMap}
      selectedSeats={["1", "2"]}
      requiredCount={2}
      onToggle={onToggle}
      onFull={onFull}
      chooseLabel="Choose 2 seats"
      {...props}
    />
  );
  const seat = (name) => screen.getByRole("button", { name: new RegExp(`^${name}$`) });
  return { onToggle, onFull, seat };
};

describe("ChangeSeatMap", () => {
  test("reports a tap on a free seat when every seat is already picked", () => {
    const { onToggle, onFull, seat } = renderMap();
    fireEvent.click(seat("5"));
    expect(onFull).toHaveBeenCalledTimes(1);
    expect(onToggle).not.toHaveBeenCalled();
  });

  test("still releases a picked seat when every seat is picked", () => {
    const { onToggle, onFull, seat } = renderMap();
    fireEvent.click(seat("2"));
    expect(onToggle).toHaveBeenCalledWith("2");
    expect(onFull).not.toHaveBeenCalled();
  });

  test("picks a free seat while there is room", () => {
    const { onToggle, onFull, seat } = renderMap({ selectedSeats: ["1"] });
    fireEvent.click(seat("5"));
    expect(onToggle).toHaveBeenCalledWith("5");
    expect(onFull).not.toHaveBeenCalled();
  });

  test("works without an onFull callback", () => {
    const onToggle = jest.fn();
    render(
      <ChangeSeatMap
        seatMap={seatMap}
        selectedSeats={["1", "2"]}
        requiredCount={2}
        onToggle={onToggle}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /^5$/ }));
    expect(onToggle).not.toHaveBeenCalled();
  });
});
