
const multer = require('multer');
const fs = require('fs');

jest.mock('fs', () => ({
  ...jest.requireActual('fs'),
  existsSync: jest.fn(),
  mkdirSync: jest.fn()
}));

jest.mock('multer', () => {
  const multerMock = jest.fn(options => ({
    ...options,
    options
  }));

  multerMock.diskStorage = jest.fn(config => config);

  return multerMock;
});

describe('Upload middleware', () => {
  let upload;

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();

    fs.existsSync.mockReturnValue(false);

    upload = require('../middlewares/upload.middleware');
  });

  test('crea las carpetas de uploads cuando no existen', () => {
    expect(fs.mkdirSync).toHaveBeenCalledWith(
      'uploads/productos',
      { recursive: true }
    );

    expect(fs.mkdirSync).toHaveBeenCalledWith(
      'uploads/artesanos',
      { recursive: true }
    );
  });

  test('no crea carpetas que ya existen', () => {
    fs.existsSync.mockReturnValue(true);

    jest.resetModules();
    require('../middlewares/upload.middleware');

    expect(fs.mkdirSync).not.toHaveBeenCalled();
  });

  test('configura el límite de tamaño de 5 MB', () => {
    expect(upload.options.limits.fileSize).toBe(5 * 1024 * 1024);
  });

  test('selecciona la carpeta de productos por defecto', () => {
    const cb = jest.fn();
    const req = { params: {} };
    const file = {};

    upload.options.storage.destination(req, file, cb);

    expect(cb).toHaveBeenCalledWith(null, 'uploads/productos');
  });

  test('selecciona la carpeta de artesanos', () => {
    const cb = jest.fn();
    const req = { params: { tipo: 'artesanos' } };
    const file = {};

    upload.options.storage.destination(req, file, cb);

    expect(cb).toHaveBeenCalledWith(null, 'uploads/artesanos');
  });

  test('genera un nombre limpio y único para el archivo', () => {
    const cb = jest.fn();
    const fechaOriginal = Date.now;

    Date.now = jest.fn(() => 123456);

    upload.options.storage.filename(
      {},
      { originalname: 'Mi Foto.PNG' },
      cb
    );

    expect(cb).toHaveBeenCalledWith(
      null,
      '123456-mi-foto.png'
    );

    Date.now = fechaOriginal;
  });

  test.each(['imagen.jpg', 'imagen.jpeg', 'imagen.png', 'imagen.webp', 'imagen.gif'])(
    'acepta el archivo %s',
    nombre => {
      const cb = jest.fn();

      upload.options.fileFilter(
        {},
        {
          originalname: nombre,
          mimetype: `image/${nombre.split('.').pop()}`
        },
        cb
      );

      expect(cb).toHaveBeenCalledWith(null, true);
    }
  );

  test('rechaza archivos que no son imágenes', () => {
    const cb = jest.fn();

    upload.options.fileFilter(
      {},
      {
        originalname: 'documento.pdf',
        mimetype: 'application/pdf'
      },
      cb
    );

    expect(cb).toHaveBeenCalledWith(
      expect.any(Error)
    );

    expect(cb.mock.calls[0][0].message).toBe(
      'Solo se permiten imágenes (jpeg, jpg, png, webp, gif)'
    );
  });
});
