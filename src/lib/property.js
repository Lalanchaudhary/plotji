export function getPropertyLocation(property) {
  return property?.apartment?.full_address ||
    property?.address ||
    [property?.locality, property?.city, property?.state].filter(Boolean).join(", ");
}

export function getPropertyAreaLabel(property) {
  if (property?.area === null || property?.area === undefined) return "Area not specified";
  return `${Number(property.area).toLocaleString("en-IN")} ${property.area_unit || "sqft"}`;
}

export function getPropertyUnitPriceLabel(property) {
  if (property?.price_per_unit === null || property?.price_per_unit === undefined) return "Price per unit not specified";
  return `₹${Number(property.price_per_unit).toLocaleString("en-IN")} / ${property.area_unit || "sqft"}`;
}

export function getPropertyUnitNumber(property) {
  const details = property?.details || {};
  return details.plot_number || details.flat_number || details.villa_number || details.unit_number || "";
}

export function getPropertyDetailRows(property) {
  const details = property?.details || {};
  const labels = {
    plot_number: "Plot number",
    dimensions: "Dimensions",
    length_ft: "Length (ft)",
    width_ft: "Width (ft)",
    facing: "Facing",
    road_width_ft: "Road width (ft)",
    patta_type: "Patta",
    plot_status: "Land use",
    features: "Features",
    bhk_label: "BHK",
    floor_configuration: "Floors",
    approval_status: "Approval status",
    flat_number: "Flat number",
    bhk: "BHK",
    floor_number: "Floor",
    total_floors: "Total floors",
    bathrooms: "Bathrooms",
    balconies: "Balconies",
    furnishing_status: "Furnishing",
    parking: "Parking",
    villa_name: "Villa name",
    villa_number: "Villa number",
    plot_area: "Plot area",
    built_up_area: "Built-up area",
    bedrooms: "Bedrooms",
    floors: "Floors",
    commercial_type: "Commercial type",
    unit_number: "Unit number",
    carpet_area: "Carpet area",
    frontage: "Frontage",
    washrooms: "Washrooms",
  };
  return Object.entries(details)
    .filter(([key, value]) => key !== "apartment_id" && !(key === "bhk" && details.bhk_label) && value !== "" && value !== null && value !== undefined)
    .map(([key, rawValue]) => {
      const facingLabels = { E: "East", S: "South", W: "West", N: "North", "E/S": "East / South", "S/W": "South / West", "W/N": "West / North", "N/E": "North / East" };
      const value = key === "facing" ? (facingLabels[rawValue] || rawValue) : rawValue;
      return {
      label: labels[key] || key.replace(/_/g, " "),
      value: Array.isArray(value) ? value.join(", ")
        : key === "plot_area" || key === "built_up_area" || key === "carpet_area" || key === "frontage"
        ? `${value} ${property?.area_unit || "sqft"}`
        : value,
      };
    });
}
