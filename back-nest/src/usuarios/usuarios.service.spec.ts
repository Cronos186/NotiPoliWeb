import { Test, TestingModule } from '@nestjs/testing';
import { UsuariosService } from './usuarios.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Usuario } from './usuario.entity';
import { Favorito } from './favorito.entity';
import { Repository } from 'typeorm';

describe('UsuariosService', () => {
  let service: UsuariosService;
  let usuarioRepository: Repository<Usuario>;
  let favoritoRepository: Repository<Favorito>;

  const mockUsuario: Usuario = {
    id: 1,
    nombre: 'Juan',
    apellido: 'Pérez',
    email: 'juan@test.com',
    password: 'hashedpassword123',
    fechaRegistro: '2024-01-15',
  } as Usuario;

  const mockFavorito: Favorito = {
    id: 1,
    usuario: mockUsuario,
    noticia: { id: 1 } as any,
  } as Favorito;

  const mockUsuariosConFavoritos = {
    ...mockUsuario,
    favoritos: [
      { ...mockFavorito, noticia: { id: 1 } as any },
      { ...mockFavorito, noticia: { id: 2 } as any },
      { ...mockFavorito, noticia: { id: 3 } as any },
    ],
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuariosService,
        {
          provide: getRepositoryToken(Usuario),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Favorito),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<UsuariosService>(UsuariosService);
    usuarioRepository = module.get<Repository<Usuario>>(getRepositoryToken(Usuario));
    favoritoRepository = module.get<Repository<Favorito>>(getRepositoryToken(Favorito));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of usuarios', async () => {
      const result: Usuario[] = [];
      jest.spyOn(usuarioRepository, 'find').mockResolvedValue(result);

      expect(await service.findAll()).toBe(result);
    });

    it('should return empty array when no usuarios exist', async () => {
      jest.spyOn(usuarioRepository, 'find').mockResolvedValue([]);
      const result = await service.findAll();
      expect(result).toEqual([]);
    });

    it('should call repository.find with no arguments', async () => {
      const findSpy = jest.spyOn(usuarioRepository, 'find').mockResolvedValue([]);
      await service.findAll();
      expect(findSpy).toHaveBeenCalledWith();
    });
  });

  describe('findOneByEmail', () => {
    it('should return a single usuario by email', async () => {
      jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(mockUsuario);

      const result = await service.findOneByEmail('juan@test.com');
      expect(result).toEqual(mockUsuario);
    });

    it('should return null when usuario not found', async () => {
      jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(null);
      const result = await service.findOneByEmail('noexiste@test.com');
      expect(result).toBeNull();
    });

    it('should call repository.findOneBy with correct email', async () => {
      const findOneBySpy = jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(null);
      await service.findOneByEmail('test@test.com');
      expect(findOneBySpy).toHaveBeenCalledWith({ email: 'test@test.com' });
    });
  });

  describe('create', () => {
    it('should create and return a new usuario', async () => {
      const newUsuario = new Usuario();
      newUsuario.email = 'nuevo@test.com';
      jest.spyOn(usuarioRepository, 'create').mockReturnValue(newUsuario);
      jest.spyOn(usuarioRepository, 'save').mockResolvedValue(newUsuario);

      const result = await service.create(newUsuario);
      expect(result).toBe(newUsuario);
      expect(usuarioRepository.create).toHaveBeenCalledWith(newUsuario);
      expect(usuarioRepository.save).toHaveBeenCalledWith(newUsuario);
    });

    it('should handle save errors', async () => {
      const newUsuario = new Usuario();
      jest.spyOn(usuarioRepository, 'create').mockReturnValue(newUsuario);
      jest.spyOn(usuarioRepository, 'save').mockRejectedValue(new Error('Database error'));

      await expect(service.create(newUsuario)).rejects.toThrow('Database error');
    });

    it('should call create then save in sequence', async () => {
      const newUsuario = new Usuario();
      const callOrder: string[] = [];
      const createSpy = jest.spyOn(usuarioRepository, 'create').mockImplementation((entity) => {
        callOrder.push('create');
        return newUsuario;
      });
      const saveSpy = jest.spyOn(usuarioRepository, 'save').mockImplementation((entity) => {
        callOrder.push('save');
        return Promise.resolve(newUsuario);
      });

      await service.create(newUsuario);

      expect(callOrder).toEqual(['create', 'save']);
    });
  });

  describe('getFavoritos', () => {
    it('should return array of favorito noticia IDs', async () => {
      jest.spyOn(usuarioRepository, 'findOne').mockResolvedValue(mockUsuariosConFavoritos as any);

      const result = await service.getFavoritos('juan@test.com');
      expect(result).toEqual([1, 2, 3]);
    });

    it('should return empty array when user has no favoritos', async () => {
      const usuarioSinFavoritos = {
        ...mockUsuario,
        favoritos: [],
      };
      jest.spyOn(usuarioRepository, 'findOne').mockResolvedValue(usuarioSinFavoritos as any);

      const result = await service.getFavoritos('juan@test.com');
      expect(result).toEqual([]);
    });

    it('should return empty array when user not found', async () => {
      jest.spyOn(usuarioRepository, 'findOne').mockResolvedValue(null);

      const result = await service.getFavoritos('juan@test.com');
      expect(result).toEqual([]);
    });

    it('should call repository.findOne with correct email and relations', async () => {
      const findOneSpy = jest.spyOn(usuarioRepository, 'findOne').mockResolvedValue(null);
      await service.getFavoritos('juan@test.com');
      expect(findOneSpy).toHaveBeenCalledWith(
        expect.objectContaining({ where: { email: 'juan@test.com' }, relations: ['favoritos', 'favoritos.noticia'] })
      );
    });
  });

  describe('addFavorito', () => {
    it('should create and save a new favorito', async () => {
      jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(mockUsuario);
      jest.spyOn(favoritoRepository, 'create').mockReturnValue(mockFavorito);
      jest.spyOn(favoritoRepository, 'save').mockResolvedValue(mockFavorito);

      await service.addFavorito('juan@test.com', 3);

      expect(favoritoRepository.create).toHaveBeenCalled();
      expect(favoritoRepository.save).toHaveBeenCalledWith(mockFavorito);
    });

    it('should handle user not found gracefully', async () => {
      jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(null);

      await expect(service.addFavorito('noexiste@test.com', 1)).resolves.toBeUndefined();
    });

    it('should pass correct data to favorito creation', async () => {
      jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(mockUsuario);
      const createSpy = jest.spyOn(favoritoRepository, 'create').mockReturnValue(mockFavorito);
      jest.spyOn(favoritoRepository, 'save').mockResolvedValue(mockFavorito);

      await service.addFavorito('juan@test.com', 3);

      const createCall = createSpy.mock.calls[0][0] as Favorito;
      expect(createCall.usuario).toBeDefined();
      expect(createCall.noticia).toBeDefined();
      expect(createCall.noticia?.id).toBe(3);
    });

    it('should return void', async () => {
      jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(mockUsuario);
      jest.spyOn(favoritoRepository, 'create').mockReturnValue(mockFavorito);
      jest.spyOn(favoritoRepository, 'save').mockResolvedValue(mockFavorito);

      const result = await service.addFavorito('juan@test.com', 1);
      expect(result).toBeUndefined();
    });
  });

  describe('removeFavorito', () => {
    it('should delete a favorito by usuario and noticia id', async () => {
      jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(mockUsuario);
      jest.spyOn(favoritoRepository, 'delete').mockResolvedValue({ affected: 1, raw: {} });

      await service.removeFavorito('juan@test.com', 1);

      expect(favoritoRepository.delete).toHaveBeenCalled();
    });

    it('should handle favorito not found gracefully', async () => {
      jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(mockUsuario);
      jest.spyOn(favoritoRepository, 'delete').mockResolvedValue({ affected: 0, raw: {} });

      await expect(service.removeFavorito('juan@test.com', 999)).resolves.toBeUndefined();
    });

    it('should call delete with correct parameters', async () => {
      jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(mockUsuario);
      const deleteSpy = jest.spyOn(favoritoRepository, 'delete').mockResolvedValue({ affected: 1, raw: {} });

      await service.removeFavorito('juan@test.com', 5);

      const deleteCall = deleteSpy.mock.calls[0][0] as { usuario: { id: number }; noticia: { id: number } };
      expect(deleteCall.usuario).toBeDefined();
      expect(deleteCall.noticia).toBeDefined();
      expect(deleteCall.noticia.id).toBe(5);
    });

    it('should return void', async () => {
      jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(mockUsuario);
      jest.spyOn(favoritoRepository, 'delete').mockResolvedValue({ affected: 1, raw: {} });

      const result = await service.removeFavorito('juan@test.com', 1);
      expect(result).toBeUndefined();
    });
  });
});