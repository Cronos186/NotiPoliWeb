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
      const result = [];
      jest.spyOn(usuarioRepository, 'find').mockResolvedValue(result);

      expect(await service.findAll()).toBe(result);
    });
  });

  describe('findOneByEmail', () => {
    it('should return a single usuario by email', async () => {
      const result = new Usuario();
      result.email = 'test@test.com';
      jest.spyOn(usuarioRepository, 'findOneBy').mockResolvedValue(result);

      expect(await service.findOneByEmail('test@test.com')).toBe(result);
    });
  });

  describe('create', () => {
    it('should create and return a new usuario', async () => {
      const newUsuario = new Usuario();
      newUsuario.email = 'new@test.com';
      jest.spyOn(usuarioRepository, 'create').mockReturnValue(newUsuario);
      jest.spyOn(usuarioRepository, 'save').mockResolvedValue(newUsuario);

      expect(await service.create(newUsuario)).toBe(newUsuario);
    });
  });
});