pertama implementasikan api yang ada di SOP_Backend_Postman_Collection.json buatkan implementasinya ke frontend, untuk aksesnya 

Kewenangan Pengguna User Roles
Tabulasi
Pengguna
Modul
Permohonan Meeting Manajemen User
Notifikasi
Pengajuan Approval Schedule User Role
Amil C,R,U,D R
Staff R,U,D C,R,U,D R C
Kadiv R,U,D C R C,R,U,D C,R,U,D C
Direktur R,U,D C R R C
Notes
1. Dalam menambah, mengupdate, dan menghapus user hanya dapat dilakukan oleh posisi
Kadiv termasuk dalam hal penambahan role

untuk base url nya letakin di .env, sekaligus buatkan lib untuk fetch api, types buat data, implentasikan api kedalam component dan page yang sudah disediakan tanpa merubah ui nya