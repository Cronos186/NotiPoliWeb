import { Test, TestingModule } from '@nestjs/testing';
import { UsuariosController } from './usuarios.controller';
import { UsuariosService } from './usuarios.service';
import { Usuario } from './usuario.entity';

describe('UsuariosController', () => {
  let controller: UsuariosController;
  let service: UsuariosService;

  const mockUsuario: Usuario = {
    id: 1,
    nombre: 'Juan',
    apellido: 'Pérez',
    email: 'juan@test.com',
    password: 'hashedpassword123',
    fechaRegistro: '2024-01-15',
    favoritos: [],
  } as Usuario;

  const mockUsuariosArray: Usuario[] = [mockUsuario];

  const mockFavoritosIds: number[] = [1, 2, 3];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsuariosController],
      providers: [
        {
          provide: UsuariosService,
          useValue: {
            findAll: jest.fn().mockResolvedValue(mockUsuariosArray),
            findOneByEmail: jest.fn().mockResolvedValue(mockUsuario),
            create: jest.fn().mockResolvedValue(mockUsuario),
            getFavoritos: jest.fn().mockResolvedValue(mockFavoritosIds),
            addFavorito: jest.fn().mockResolvedValue(undefined),
            removeFavorito: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    controller = module.get<UsuariosController>(UsuariosController);
    service = module.get<UsuariosService>(UsuariosService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of usuarios', async () => {
      const result = await controller.findAll();
      expect(result).toEqual(mockUsuariosArray);
      expect(service.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when no usuarios exist', async () => {
      jest.spyOn(service, 'findAll').mockResolvedValueOnce([]);
      const result = await controller.findAll();
      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a single usuario by email', async () => {
      const result = await controller.findOne('juan@test.com');
      expect(result).toEqual(mockUsuario);
      expect(service.findOneByEmail).toHaveBeenCalledWith('juan@test.com');
    });

    it('should return null when usuario not found', async () => {
      jest.spyOn(service, 'findOneByEmail').mockResolvedValueOnce(null);
      const result = await controller.findOne('noexiste@test.com');
      expect(result).toBeNull();
      expect(service.findOneByEmail).toHaveBeenCalledWith('noexiste@test.com');
    });
  });

  describe('create', () => {
    it('should create and return a new usuario', async () => {
      const { id, ...nuevoUsuario } = { ...mockUsuario, email: 'nuevo@test.com' };
      const result = await controller.create(nuevoUsuario as Usuario);
      expect(result).toEqual(mockUsuario);
      expect(service.create).toHaveBeenCalledWith(nuevoUsuario);
    });

    it('should pass the full usuario object to service', async () => {
      const dto = {
        nombre: 'María',
        apellido: 'García',
        email: 'maria@test.com',
        password: 'password123',
        fechaRegistro: '2024-01-20',
      };
      await controller.create(dto as Usuario);
      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('getFavoritos', () => {
    it('should return array of favorito noticia IDs', async () => {
      const result = await controller.getFavoritos('juan@test.com');
      expect(result).toEqual(mockFavoritosIds);
      expect(service.getFavoritos).toHaveBeenCalledWith('juan@test.com');
    });

    it('should return empty array when user has no favoritos', async () => {
      jest.spyOn(service, 'getFavoritos').mockResolvedValueOnce([]);
      const result = await controller.getFavoritos('juan@test.com');
      expect(result).toEqual([]);
    });

    it('should return empty array when user not found', async () => {
      jest.spyOn(service, 'getFavoritos').mockResolvedValueOnce([]);
      const result = await controller.getFavoritos('noexiste@test.com');
      expect(result).toEqual([]);
    });
  });

  describe('addFavorito', () => {
    it('should call service addFavorito with email and noticiaId', async () => {
      await controller.addFavorito('juan@test.com', '5');
      expect(service.addFavorito).toHaveBeenCalledWith('juan@test.com', 5);
    });

    it('should parse string noticiaId to number', async () => {
      await controller.addFavorito('juan@test.com', '42');
      expect(service.addFavorito).toHaveBeenCalledWith('juan@test.com', 42);
    });

    it('should return void', async () => {
      const result = await controller.addFavorito('juan@test.com', '1');
      expect(result).toBeUndefined();
    });
  });

  describe('removeFavorito', () => {
    it('should call service removeFavorito with email and noticiaId', async () => {
      await controller.removeFavorito('juan@test.com', '5');
      expect(service.removeFavorito).toHaveBeenCalledWith('juan@test.com', 5);
    });

    it('should parse string noticiaId to number', async () => {
      await controller.removeFavorito('juan@test.com', '42');
      expect(service.removeFavorito).toHaveBeenCalledWith('juan@test.com', 42);
    });

    it('should return void', async () => {
      const result = await controller.removeFavorito('juan@test.com', '1');
      expect(result).toBeUndefined();
    });
  });
});