# Stock Market Company Dashboard

A comprehensive Angular application for managing stock market companies with a full CRUD interface, built with Angular Material and Bootstrap.

## Features

- **Company Management**: Add, edit, delete, and view companies
- **Material Design**: Modern UI with Angular Material components
- **Responsive Design**: Works on desktop and mobile devices
- **Search & Filter**: Real-time search functionality
- **Sorting & Pagination**: Advanced table features
- **Form Validation**: Comprehensive form validation
- **Backend API**: JSON Server backend for data persistence

## Prerequisites

- Node.js (v16 or higher)
- Angular CLI
- JSON Server (installed globally)

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install JSON Server globally (if not already installed):**
   ```bash
   npm install -g json-server
   ```

## Running the Application

### Step 1: Start the Backend Server

Open a terminal and run:
```bash
json-server --watch db.json --port 3000
```

This will start the JSON Server backend on `http://localhost:3000`

### Step 2: Start the Angular Application

Open another terminal and run:
```bash
ng serve
```

The application will be available at `http://localhost:4200`

## API Endpoints

The backend provides the following REST API endpoints:

- `GET /companies` - Get all companies
- `GET /companies/:id` - Get company by ID
- `POST /companies` - Create new company
- `PUT /companies/:id` - Update company
- `DELETE /companies/:id` - Delete company

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── company-list/          # Company listing with table
│   │   ├── company-detail/        # Individual company view
│   │   └── company-form/          # Add/edit company form
│   ├── models/
│   │   └── company.ts            # Company data model
│   ├── services/
│   │   └── company.service.ts    # API service layer
│   ├── app.component.*           # Main app component
│   ├── app.module.ts             # App module configuration
│   └── app-routing.module.ts     # Routing configuration
├── assets/                       # Static assets
└── styles.css                    # Global styles
```

## Technologies Used

- **Frontend**: Angular 16, Angular Material, Bootstrap 5
- **Backend**: JSON Server
- **Styling**: CSS3, Bootstrap, Material Design
- **Icons**: Font Awesome
- **HTTP Client**: Angular HttpClient

## Features in Detail

### Company List
- Material table with sorting and pagination
- Real-time search filtering
- Action buttons for view, edit, and delete
- Responsive design

### Company Form
- Reactive forms with validation
- Add and edit functionality
- Real-time form preview
- Error handling and user feedback

### Company Detail
- Detailed company information display
- Action buttons for edit and delete
- Stock information with market cap calculation
- Navigation back to list

## Data Model

```typescript
class Company {
  companyId: number;
  companyName: string;
  companyStockPrice: number;
  companyCEO: string;
}
```

## Development

To run the application in development mode:

1. Start the backend: `json-server --watch db.json --port 3000`
2. Start the frontend: `ng serve`
3. Open browser: `http://localhost:4200`

## Building for Production

```bash
ng build --configuration production
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
