import { Test, TestingModule } from '@nestjs/testing';
import { NoticiasController } from './noticias.controller';
import { NoticiasService } from './noticias.service';
import { Noticia } from './noticia.entity';

describe('NoticiasController', () => {
  let controller: NoticiasController;
  let service: NoticiasService;

  const mockNoticia: Noticia = {
    id: 1,
    titulo: 'Noticia de prueba',
    categoria: 'Tecnología',
    imagen: 'https://example.com/imagen.jpg',
    descripcion: 'Descripción de prueba',
    contenido: 'Contenido completo de la noticia',
    fecha: '2024-01-15',
    autorEmail: 'autor@test.com',
    autorNombre: 'Autor Prueba',
  } as Noticia;

  const mockNoticiasArray: Noticia[] = [mockNoticia];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NoticiasController],
      providers: [
        {
          provide: NoticiasService,
          useValue: {
            findAll: jest.fn().mockResolvedValue(mockNoticiasArray),
            findOne: jest.fn().mockResolvedValue(mockNoticia),
            create: jest.fn().mockResolvedValue(mockNoticia),
            remove: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    controller = module.get<NoticiasController>(NoticiasController);
    service = module.get<NoticiasService>(NoticiasService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of noticias', async () => {
      const result = await controller.findAll();
      expect(result).toEqual(mockNoticiasArray);
      expect(service.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when no noticias exist', async () => {
      jest.spyOn(service, 'findAll').mockResolvedValueOnce([]);
      const result = await controller.findAll();
      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a single noticia by id', async () => {
      const result = await controller.findOne('1');
      expect(result).toEqual(mockNoticia);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });

    it('should return null when noticia not found', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValueOnce(null);
      const result = await controller.findOne('999');
      expect(result).toBeNull();
      expect(service.findOne).toHaveBeenCalledWith(999);
    });

    it('should parse string id to number', async () => {
      await controller.findOne('42');
      expect(service.findOne).toHaveBeenCalledWith(42);
    });
  });

  describe('create', () => {
    it('should create and return a new noticia', async () => {
      const { id, ...nuevaNoticia } = mockNoticia;
      const result = await controller.create(nuevaNoticia as Noticia);
      expect(result).toEqual(mockNoticia);
      expect(service.create).toHaveBeenCalledWith(nuevaNoticia);
    });

    it('should pass the full noticia object to service', async () => {
      const dto = {
        titulo: 'Nueva noticia',
        categoria: 'Deportes',
        imagen: 'https://example.com/nueva.jpg',
        descripcion: 'Nueva descripción',
        contenido: 'Nuevo contenido',
        fecha: '2024-01-20',
        autorEmail: 'nuevo@test.com',
        autorNombre: 'Nuevo Autor',
      };
      await controller.create(dto as Noticia);
      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('remove', () => {
    it('should call service remove with parsed id', async () => {
      await controller.remove('1');
      expect(service.remove).toHaveBeenCalledWith(1);
    });

    it('should parse string id to number for removal', async () => {
      await controller.remove('99');
      expect(service.remove).toHaveBeenCalledWith(99);
    });

    it('should return void', async () => {
      const result = await controller.remove('1');
      expect(result).toBeUndefined();
    });
  });
});