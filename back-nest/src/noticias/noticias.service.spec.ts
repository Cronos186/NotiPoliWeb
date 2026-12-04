import { Test, TestingModule } from '@nestjs/testing';
import { NoticiasService } from './noticias.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Noticia } from './noticia.entity';
import { Repository } from 'typeorm';

describe('NoticiasService', () => {
  let service: NoticiasService;
  let repository: Repository<Noticia>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NoticiasService,
        {
          provide: getRepositoryToken(Noticia),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<NoticiasService>(NoticiasService);
    repository = module.get<Repository<Noticia>>(getRepositoryToken(Noticia));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of noticias', async () => {
      const result = [];
      jest.spyOn(repository, 'find').mockResolvedValue(result);

      expect(await service.findAll()).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should return a single noticia', async () => {
      const result = new Noticia();
      jest.spyOn(repository, 'findOneBy').mockResolvedValue(result);

      expect(await service.findOne(1)).toBe(result);
    });
  });
});