const { PrismaClient } = require('@prisma/client');
const { hashPassword } = require('../src/utils/auth.utils');
const prisma = new PrismaClient();
const { faker } = require('@faker-js/faker');

// Constants
const NUM_USERS = 100;
const NUM_CATEGORIES = 50;
const MIN_COMICS_PER_CATEGORY = 20;
const MAX_COMICS_PER_CATEGORY = 40;
const MIN_DETAILS_PER_COMIC = 20;
const MAX_DETAILS_PER_COMIC = 50;
const NUM_ORDERS_PER_STATUS = 100;
const ORDER_STATUSES = ['PENDING', 'SHIPPING', 'SUCCESS', 'BACKPENDING', 'BACK'];
const PAYMENT_METHODS = ['COD', 'TRANSFER'];
const COMIC_GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sport', 'Supernatural', 'Thriller'];

// Helper function to get random integer between min and max (inclusive)
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Helper function to get a random array element
function getRandomElement(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// Helper function to generate Vietnamese-style names
function generateVietnameseName() {
    const firstNames = ['Nguyen', 'Tran', 'Le', 'Pham', 'Hoang', 'Huynh', 'Vo', 'Dang', 'Bui', 'Do', 'Ho', 'Ngo', 'Duong', 'Ly'];
    const middleNames = ['Van', 'Thi', 'Huu', 'Dinh', 'Manh', 'Cong', 'Duc', 'Xuan', 'Minh', 'Quoc', 'Tien', 'The', 'Ngoc', 'Duy'];
    const lastNames = [
        'An',
        'Anh',
        'Bao',
        'Binh',
        'Cuong',
        'Dat',
        'Dung',
        'Giang',
        'Hai',
        'Hieu',
        'Hoang',
        'Hung',
        'Huy',
        'Khanh',
        'Lam',
        'Long',
        'Minh',
        'Nam',
        'Nghia',
        'Nhan',
        'Phong',
        'Phu',
        'Quan',
        'Quang',
        'Son',
        'Tai',
        'Tam',
        'Tan',
        'Thanh',
        'Thang',
        'Thien',
        'Thinh',
        'Thuan',
        'Tien',
        'Toan',
        'Trung',
        'Tuan',
        'Tung',
        'Viet',
        'Vinh',
    ];

    return `${getRandomElement(firstNames)} ${getRandomElement(middleNames)} ${getRandomElement(lastNames)}`;
}

// Helper function to generate phone numbers
function generatePhoneNumber() {
    const prefixes = [
        '032',
        '033',
        '034',
        '035',
        '036',
        '037',
        '038',
        '039',
        '070',
        '076',
        '077',
        '078',
        '079',
        '081',
        '082',
        '083',
        '084',
        '085',
        '086',
        '088',
        '089',
        '090',
        '091',
        '092',
        '093',
        '094',
        '096',
        '097',
        '098',
        '099',
    ];
    return getRandomElement(prefixes) + Array.from({ length: 7 }, () => Math.floor(Math.random() * 10)).join('');
}

// Helper function to generate Vietnamese address
function generateVietnameseAddress() {
    const streets = [
        'Nguyen Hue',
        'Le Loi',
        'Tran Hung Dao',
        'Hai Ba Trung',
        'Dinh Tien Hoang',
        'Pham Ngu Lao',
        'Le Duan',
        'Pasteur',
        'Nam Ky Khoi Nghia',
        'Vo Van Tan',
        'Tran Phu',
        'Cach Mang Thang Tam',
        'Le Thanh Ton',
        'Nguyen Trai',
        'Nguyen Van Cu',
    ];
    const districts = [
        'Quan 1',
        'Quan 2',
        'Quan 3',
        'Quan 4',
        'Quan 5',
        'Quan 6',
        'Quan 7',
        'Quan 8',
        'Quan 9',
        'Quan 10',
        'Quan 11',
        'Quan 12',
        'Quan Binh Thanh',
        'Quan Go Vap',
        'Quan Phu Nhuan',
        'Quan Tan Binh',
        'Quan Tan Phu',
        'Quan Thu Duc',
    ];
    const cities = ['Ho Chi Minh', 'Ha Noi', 'Da Nang', 'Can Tho', 'Hai Phong', 'Nha Trang', 'Vung Tau', 'Binh Duong', 'Dong Nai', 'Hue'];

    const houseNumber = Math.floor(Math.random() * 1000) + 1;
    const street = getRandomElement(streets);
    const district = getRandomElement(districts);
    const city = getRandomElement(cities);

    return `${houseNumber} ${street}, ${district}, ${city}`;
}

// Main function to seed the database
async function main() {
    console.log('Starting the seeding process...');

    // Clear existing data
    console.log('Clearing existing data...');
    await prisma.chiTietHuyDonHang.deleteMany({});
    await prisma.donHang.deleteMany({});
    await prisma.diaChiNhanHang.deleteMany({});
    await prisma.gioHang.deleteMany({});
    await prisma.chiTietTruyen.deleteMany({});
    await prisma.truyen.deleteMany({});
    await prisma.danhMuc.deleteMany({});
    await prisma.maGiamGia.deleteMany({});
    await prisma.nguoiDung.deleteMany({});

    console.log('Creating users...');

    // Create admin user
    const adminPassword = await hashPassword('123456');
    const admin = await prisma.nguoiDung.create({
        data: {
            tenDangNhap: 'admin',
            matKhau: adminPassword,
            vaiTro: 'ADMIN',
            nickname: 'Admin',
            fullName: 'Administrator',
        },
    });

    console.log('Admin user created:', admin.id);

    // Create regular users
    const users = [];

    for (let i = 0; i < NUM_USERS; i++) {
        const username =
            faker.internet
                .username()
                .toLowerCase()
                .replace(/[^a-z0-9]/g, '') + i;
        const password = await hashPassword('user123');
        const fullName = generateVietnameseName();

        const user = await prisma.nguoiDung.create({
            data: {
                tenDangNhap: username,
                matKhau: password,
                vaiTro: 'USER',
                nickname: faker.internet.displayName(),
                fullName: fullName,
            },
        });

        users.push(user);

        // Create shipping addresses for each user (1-3 addresses)
        const numAddresses = getRandomInt(1, 3);
        for (let j = 0; j < numAddresses; j++) {
            await prisma.diaChiNhanHang.create({
                data: {
                    diaChi: generateVietnameseAddress(),
                    tenNguoiNhan: fullName,
                    soDienThoai: generatePhoneNumber(),
                    userId: user.id,
                },
            });
        }

        if (i % 10 === 0) {
            console.log(`Created ${i} users...`);
        }
    }

    console.log(`Created ${users.length} regular users`);

    // Create categories
    console.log('Creating categories...');
    const categories = [];

    for (let i = 0; i < NUM_CATEGORIES; i++) {
        const category = await prisma.danhMuc.create({
            data: {
                tenDanhMuc: `${faker.commerce.department()} ${i + 1}`,
                moTa: faker.lorem.paragraph(),
            },
        });

        categories.push(category);
    }

    console.log(`Created ${categories.length} categories`);

    // Create comics and comic details
    console.log('Creating comics and their details...');
    const allComicDetails = [];

    for (const category of categories) {
        const numComics = getRandomInt(MIN_COMICS_PER_CATEGORY, MAX_COMICS_PER_CATEGORY);

        for (let i = 0; i < numComics; i++) {
            const comic = await prisma.truyen.create({
                data: {
                    tenTruyen: faker.commerce.productName(),
                    hinhAnh: `https://picsum.photos/seed/${Date.now() + i}/400/600`,
                    moTa: faker.lorem.paragraphs(3),
                    theLoai: getRandomElement(COMIC_GENRES),
                    soTapHienTai: getRandomInt(1, 100),
                    tacGia: generateVietnameseName(),
                    maDanhMuc: category.id,
                },
            });

            // Create comic details
            const numDetails = getRandomInt(MIN_DETAILS_PER_COMIC, MAX_DETAILS_PER_COMIC);

            for (let j = 0; j < numDetails; j++) {
                const comicDetail = await prisma.chiTietTruyen.create({
                    data: {
                        tenTapTruyen: `Tập ${j + 1}: ${faker.lorem.words(3)}`,
                        hinhAnh: `https://picsum.photos/seed/${Date.now() + i + j}/400/600`,
                        giaBan: parseFloat((getRandomInt(10000, 50000) / 1000).toFixed(3)) * 1000, // Price in VND
                        soTrang: getRandomInt(20, 100),
                        soLuongTon: getRandomInt(10, 200),
                        soLuongDaBan: getRandomInt(0, 1000),
                        maTruyen: comic.id,
                    },
                });

                allComicDetails.push(comicDetail);
            }
        }
    }

    console.log(`Created ${allComicDetails.length} comic details across ${categories.length} categories`);

    // Create orders
    console.log('Creating orders...');
    const firstTenUsers = users.slice(0, 10);

    // Get addresses for the first 10 users
    const userAddresses = [];
    for (const user of firstTenUsers) {
        const addresses = await prisma.diaChiNhanHang.findMany({
            where: { userId: user.id },
        });
        if (addresses.length > 0) {
            userAddresses.push({ userId: user.id, addresses });
        }
    }

    // Create orders for each status type
    for (const status of ORDER_STATUSES) {
        for (let i = 0; i < NUM_ORDERS_PER_STATUS; i++) {
            // Select a random user from the first 10 users
            const userIndex = getRandomInt(0, userAddresses.length - 1);
            const userData = userAddresses[userIndex];

            if (!userData || !userData.addresses || userData.addresses.length === 0) {
                continue;
            }

            const userId = userData.userId;
            const address = getRandomElement(userData.addresses);

            // Select a random comic detail
            const comicDetail = getRandomElement(allComicDetails);
            const quantity = getRandomInt(1, 5);
            const totalPrice = comicDetail.giaBan * quantity;

            const order = await prisma.donHang.create({
                data: {
                    soLuong: quantity,
                    tongTien: totalPrice,
                    trangThai: status,
                    phuongThucThanhToan: getRandomElement(PAYMENT_METHODS),
                    userId: userId,
                    maChiTietTruyen: comicDetail.id,
                    ngayTao: faker.date.between({
                        from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
                        to: new Date(),
                    }),
                },
            });

            // If status is BACKPENDING or BACK, create cancellation details
            if (status === 'BACKPENDING' || status === 'BACK') {
                await prisma.chiTietHuyDonHang.create({
                    data: {
                        isAccept: status === 'BACK' ? 1 : 0,
                        reasonBack: faker.lorem.sentence(),
                        replyContent: status === 'BACK' ? faker.lorem.sentence() : null,
                        replyAt: status === 'BACK' ? faker.date.recent({ days: 5 }) : null,
                        maDonHang: order.id,
                        userId: userId,
                    },
                });
            }

            if (i % 10 === 0) {
                console.log(`Created ${i} ${status} orders...`);
            }
        }

        console.log(`Created ${NUM_ORDERS_PER_STATUS} ${status} orders`);
    }

    console.log('Database seeding completed successfully!');
}

main()
    .catch((e) => {
        console.error('Error during seeding:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
