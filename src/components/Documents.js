// =====================================================================
//  Documents.js — LIJST MET WERKBLADEN EN DOCUMENTEN
//
//  Toont alle documenten uit src/data/documents.json.
//  Klik op een naam: het bestand opent in een NIEUW tabblad.
//
//  Een document toevoegen:
//   1. Zet het bestand (bijv. een pdf) in de map  public/documents/
//   2. Voeg een regel toe in  src/data/documents.json :
//        { "name": "Mijn werkblad.pdf", "file": "Mijn werkblad.pdf", "date": "01-12-2026" }
//      name -> wat je op het scherm ziet
//      file -> de precieze bestandsnaam in public/documents/
//      date -> de datum die erbij staat
// =====================================================================
import "./Documents.css";
import { IconFile } from "@tabler/icons-react";
import documentsData from "../assets/documents.json";

// Map waar de bestanden staan (public/documents/).
// process.env.PUBLIC_URL = de basis van de site (lokaal meestal leeg).
const DOCUMENTS_FOLDER = `${process.env.PUBLIC_URL}/documents/`;

export default function Documents() {
  const documents = documentsData.documents;

  return (
    <section className="documents panel">
      <h1 className="panel-title">WORKSHEETS & DOCUMENTS</h1>

      {/* Een tabel: kolommen "File name" en "Date" */}
      <table className="documents-table">
        <thead>
          <tr>
            <th aria-hidden="true"></th>
            <th>File name</th>
            <th className="documents-date">Date</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc) => (
            <tr key={doc.file}>
              <td className="documents-icon">
                <IconFile size={26} stroke={1.5} aria-hidden="true" />
              </td>
              <td>
                {/* target="_blank" = nieuw tabblad.
                    rel="noopener noreferrer" = veilig: de nieuwe pagina kan
                    niet terug-praten met onze app. */}
                <a
                  href={DOCUMENTS_FOLDER + encodeURIComponent(doc.file)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {doc.name}
                </a>
              </td>
              <td className="documents-date">{doc.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
