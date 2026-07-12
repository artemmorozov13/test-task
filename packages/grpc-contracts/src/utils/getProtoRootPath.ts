// packages/grpc-contracts/src/utils/getProtoRootPath.ts
import fs from 'fs';
import path from 'path';

export const getProtoRootPath = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  if (isProduction) {
    const cwdContractsPath = path.resolve(
      process.cwd(),
      'packages/grpc-contracts/dist/contracts',
    );

    if (fs.existsSync(cwdContractsPath)) {
      return cwdContractsPath;
    }

    return '/usr/src/app/packages/grpc-contracts/dist/contracts';
  }
  
  // В development режиме путь относительно этого файла
  return path.resolve(__dirname, '../../contracts');
};
