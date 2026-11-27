import styled from "styled-components";

const navy = "#0e3a66";
const line = "#e6edf5";

export const Panel = styled.section`
  margin: 0 16px 14px;
  padding: 12px 14px;
  border: 1px solid ${line};
  border-radius: 10px;
  background: #f8fbff;
  color: #1e293b;

  @media (max-width: 640px) {
    margin: 0 12px 12px;
    padding: 10px 12px;
  }

  @media print {
    break-inside: avoid;
    background: #fff;
  }
`;

export const Title = styled.h2`
  margin: 0 0 6px;
  font-size: 14px;
  font-weight: 800;
  color: ${navy};
  line-height: 1.3;
`;

export const Bi = styled.span`
  display: inline;

  [lang="ar"] {
    font-weight: 700;
  }
`;

export const Sep = styled.span`
  opacity: 0.55;
  padding: 0 0.2em;
`;

export const Lede = styled.p`
  margin: 0 0 10px;
  font-size: 11px;
  color: #475569;
  line-height: 1.45;
`;

export const Grid = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px;

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }

  .eticket-pdf & {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const Row = styled.li`
  min-width: 0;
  padding: 6px 8px;
  background: #fff;
  border: 1px solid ${line};
  border-radius: 8px;
`;

export const RowWide = styled(Row)`
  grid-column: 1 / -1;
`;

export const Label = styled.p`
  margin: 0 0 2px;
  font-size: 10px;
  color: #64748b;
  font-weight: 600;
`;

export const Value = styled.p`
  margin: 0;
  font-size: 12px;
  font-weight: 800;
  color: #0f172a;
  overflow-wrap: anywhere;
`;

export const Stats = styled.div`
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(${({ $cols = 4 }) => $cols}, minmax(0, 1fr));
  gap: 8px;

  @media (max-width: 640px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .eticket-pdf & {
    grid-template-columns: repeat(${({ $cols = 4 }) => $cols}, minmax(0, 1fr));
  }
`;

export const Stat = styled.div`
  padding: 8px;
  border-radius: 8px;
  border: 1px solid ${line};
  background: #fff;
`;

export const StatTotal = styled(Stat)`
  background: ${navy};
  border-color: ${navy};

  ${Label}, ${Value} {
    color: #fff;
  }
`;

export const StatCancel = styled(Stat)`
  ${Value} {
    color: #b91c1c;
  }
`;

export const CtaWrap = styled.div`
  margin-top: 12px;
  display: flex;
  justify-content: flex-start;
`;

export const Cta = styled.button`
  appearance: none;
  border: 0;
  cursor: pointer;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 800;
  background: ${navy};
  color: #fff;

  &:hover {
    filter: brightness(1.05);
  }

  @media print {
    display: none !important;
  }

  .eticket-pdf & {
    display: none !important;
  }
`;
