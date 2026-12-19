.class public abstract Lcom/etherealnymph/courseflow/PrivateVault;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I

.field private static final RNG:Ljava/security/SecureRandom;


# direct methods
.method static constructor <clinit>()V
    .registers 1

    .line 27
    new-instance v0, Ljava/security/SecureRandom;

    invoke-direct {v0}, Ljava/security/SecureRandom;-><init>()V

    sput-object v0, Lcom/etherealnymph/courseflow/PrivateVault;->RNG:Ljava/security/SecureRandom;

    return-void
.end method

.method public static create(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Vault;
    .registers 6

    const/16 v0, 0x10

    new-array v0, v0, [B

    .line 146
    sget-object v1, Lcom/etherealnymph/courseflow/PrivateVault;->RNG:Ljava/security/SecureRandom;

    invoke-virtual {v1, v0}, Ljava/security/SecureRandom;->nextBytes([B)V

    .line 59
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/PrivateVault;->derive(Ljava/lang/String;[B)Ljavax/crypto/spec/SecretKeySpec;

    move-result-object p0

    .line 60
    new-instance v2, Lcom/etherealnymph/courseflow/Store$Vault;

    const/4 v3, 0x0

    invoke-direct {v2, v3}, Lcom/etherealnymph/courseflow/Store$Vault;-><init>(I)V

    .line 61
    sget v3, Lcom/etherealnymph/courseflow/Store;->$r8$clinit:I

    const/4 v3, 0x2

    .line 1537
    invoke-static {v0, v3}, Landroid/util/Base64;->encodeToString([BI)Ljava/lang/String;

    move-result-object v0

    .line 61
    iput-object v0, v2, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    const/16 v0, 0xc

    new-array v0, v0, [B

    .line 146
    invoke-virtual {v1, v0}, Ljava/security/SecureRandom;->nextBytes([B)V

    const-string v1, "courseflow.private.v1"

    .line 63
    sget-object v4, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v1, v4}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v1

    const/4 v4, 0x1

    invoke-static {v4, p0, v0, v1}, Lcom/etherealnymph/courseflow/PrivateVault;->crypt(ILjavax/crypto/SecretKey;[B[B)[B

    move-result-object p0

    .line 1537
    invoke-static {v0, v3}, Landroid/util/Base64;->encodeToString([BI)Ljava/lang/String;

    move-result-object v0

    .line 64
    iput-object v0, v2, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    .line 1537
    invoke-static {p0, v3}, Landroid/util/Base64;->encodeToString([BI)Ljava/lang/String;

    move-result-object p0

    .line 65
    iput-object p0, v2, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    return-object v2
.end method

.method private static crypt(ILjavax/crypto/SecretKey;[B[B)[B
    .registers 7

    const-string v0, "AES/GCM/NoPadding"

    .line 139
    invoke-static {v0}, Ljavax/crypto/Cipher;->getInstance(Ljava/lang/String;)Ljavax/crypto/Cipher;

    move-result-object v0

    .line 140
    new-instance v1, Ljavax/crypto/spec/GCMParameterSpec;

    const/16 v2, 0x80

    invoke-direct {v1, v2, p2}, Ljavax/crypto/spec/GCMParameterSpec;-><init>(I[B)V

    invoke-virtual {v0, p0, p1, v1}, Ljavax/crypto/Cipher;->init(ILjava/security/Key;Ljava/security/spec/AlgorithmParameterSpec;)V

    .line 141
    invoke-virtual {v0, p3}, Ljavax/crypto/Cipher;->doFinal([B)[B

    move-result-object p0

    return-object p0
.end method

.method public static decrypt(Lcom/etherealnymph/courseflow/Store$PrivateNote;Ljavax/crypto/spec/SecretKeySpec;)Lcom/etherealnymph/courseflow/PrivateVault$Secret;
    .registers 12

    const-string v0, ""

    .line 107
    :try_start_2
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->iv:Ljava/lang/String;

    sget v2, Lcom/etherealnymph/courseflow/Store;->$r8$clinit:I

    const/4 v2, 0x2

    .line 1541
    invoke-static {v1, v2}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object v1

    .line 107
    iget-object v3, p0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->cipher:Ljava/lang/String;

    .line 1541
    invoke-static {v3, v2}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object v3

    .line 107
    invoke-static {v2, p1, v1, v3}, Lcom/etherealnymph/courseflow/PrivateVault;->crypt(ILjavax/crypto/SecretKey;[B[B)[B

    move-result-object p1

    .line 109
    new-instance v1, Lorg/json/JSONObject;

    new-instance v2, Ljava/lang/String;

    sget-object v3, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v2, p1, v3}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    invoke-direct {v1, v2}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    .line 110
    new-instance p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    iget-object v5, p0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->id:Ljava/lang/String;

    const-string v2, "title"

    invoke-virtual {v1, v2, v0}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    const-string v2, "body"

    .line 111
    invoke-virtual {v1, v2, v0}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    iget-wide v8, p0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->updatedAt:J

    move-object v4, p1

    invoke-direct/range {v4 .. v9}, Lcom/etherealnymph/courseflow/PrivateVault$Secret;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;J)V

    const-string p0, "attachments"

    .line 112
    invoke-virtual {v1, p0}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object p0

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->parseAttachments(Lorg/json/JSONArray;)Ljava/util/ArrayList;

    move-result-object p0

    iput-object p0, p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->attachments:Ljava/util/ArrayList;
    :try_end_43
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_43} :catch_44

    return-object p1

    :catch_44
    const/4 p0, 0x0

    return-object p0
.end method

.method public static derive(Ljava/lang/String;[B)Ljavax/crypto/spec/SecretKeySpec;
    .registers 5

    .line 131
    new-instance v0, Ljavax/crypto/spec/PBEKeySpec;

    invoke-virtual {p0}, Ljava/lang/String;->toCharArray()[C

    move-result-object p0

    const v1, 0x15f90

    const/16 v2, 0x100

    invoke-direct {v0, p0, p1, v1, v2}, Ljavax/crypto/spec/PBEKeySpec;-><init>([C[BII)V

    const-string p0, "PBKDF2WithHmacSHA256"

    .line 132
    invoke-static {p0}, Ljavax/crypto/SecretKeyFactory;->getInstance(Ljava/lang/String;)Ljavax/crypto/SecretKeyFactory;

    move-result-object p0

    .line 133
    invoke-virtual {p0, v0}, Ljavax/crypto/SecretKeyFactory;->generateSecret(Ljava/security/spec/KeySpec;)Ljavax/crypto/SecretKey;

    move-result-object p0

    invoke-interface {p0}, Ljava/security/Key;->getEncoded()[B

    move-result-object p0

    .line 134
    invoke-virtual {v0}, Ljavax/crypto/spec/PBEKeySpec;->clearPassword()V

    .line 135
    new-instance p1, Ljavax/crypto/spec/SecretKeySpec;

    const-string v0, "AES"

    invoke-direct {p1, p0, v0}, Ljavax/crypto/spec/SecretKeySpec;-><init>([BLjava/lang/String;)V

    return-object p1
.end method

.method public static encrypt(Lcom/etherealnymph/courseflow/PrivateVault$Secret;Ljavax/crypto/SecretKey;)Lcom/etherealnymph/courseflow/Store$PrivateNote;
    .registers 6

    .line 90
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    .line 91
    iget-object v1, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->title:Ljava/lang/String;

    const-string v2, ""

    if-nez v1, :cond_c

    move-object v1, v2

    :cond_c
    const-string v3, "title"

    invoke-virtual {v0, v3, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 92
    iget-object v1, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->body:Ljava/lang/String;

    if-nez v1, :cond_16

    goto :goto_17

    :cond_16
    move-object v2, v1

    :goto_17
    const-string v1, "body"

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 93
    iget-object v1, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->attachments:Ljava/util/ArrayList;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->attachmentsToJson(Ljava/util/ArrayList;)Lorg/json/JSONArray;

    move-result-object v1

    const-string v2, "attachments"

    invoke-virtual {v0, v2, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const/16 v1, 0xc

    new-array v1, v1, [B

    .line 146
    sget-object v2, Lcom/etherealnymph/courseflow/PrivateVault;->RNG:Ljava/security/SecureRandom;

    invoke-virtual {v2, v1}, Ljava/security/SecureRandom;->nextBytes([B)V

    .line 96
    invoke-virtual {v0}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    sget-object v2, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v0, v2}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v0

    const/4 v2, 0x1

    .line 95
    invoke-static {v2, p1, v1, v0}, Lcom/etherealnymph/courseflow/PrivateVault;->crypt(ILjavax/crypto/SecretKey;[B[B)[B

    move-result-object p1

    .line 97
    new-instance v0, Lcom/etherealnymph/courseflow/Store$PrivateNote;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$PrivateNote;-><init>()V

    .line 98
    iget-object v2, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->id:Ljava/lang/String;

    if-eqz v2, :cond_52

    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-eqz v2, :cond_4f

    goto :goto_52

    :cond_4f
    iget-object p0, p0, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->id:Ljava/lang/String;

    goto :goto_58

    :cond_52
    :goto_52
    const-string p0, "secret"

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    :goto_58
    iput-object p0, v0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->id:Ljava/lang/String;

    const/4 p0, 0x2

    .line 1537
    invoke-static {v1, p0}, Landroid/util/Base64;->encodeToString([BI)Ljava/lang/String;

    move-result-object v1

    .line 99
    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->iv:Ljava/lang/String;

    .line 1537
    invoke-static {p1, p0}, Landroid/util/Base64;->encodeToString([BI)Ljava/lang/String;

    move-result-object p0

    .line 100
    iput-object p0, v0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->cipher:Ljava/lang/String;

    .line 101
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide p0

    iput-wide p0, v0, Lcom/etherealnymph/courseflow/Store$PrivateNote;->updatedAt:J

    return-object v0
.end method

.method public static unlock(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;
    .registers 8

    const/4 v0, 0x0

    if-eqz p0, :cond_63

    if-nez p1, :cond_6

    goto :goto_63

    .line 72
    :cond_6
    :try_start_6
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    sget v2, Lcom/etherealnymph/courseflow/Store;->$r8$clinit:I

    const/4 v2, 0x2

    .line 1541
    invoke-static {v1, v2}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object v1

    .line 73
    invoke-static {p1, v1}, Lcom/etherealnymph/courseflow/PrivateVault;->derive(Ljava/lang/String;[B)Ljavax/crypto/spec/SecretKeySpec;

    move-result-object p1

    .line 74
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v1, Ljava/lang/String;

    .line 1541
    invoke-static {v1, v2}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object v1

    .line 74
    iget-object v3, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v3, Ljava/lang/String;

    .line 1541
    invoke-static {v3, v2}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object v3

    .line 74
    invoke-static {v2, p1, v1, v3}, Lcom/etherealnymph/courseflow/PrivateVault;->crypt(ILjavax/crypto/SecretKey;[B[B)[B

    move-result-object v1

    const-string v3, "courseflow.private.v1"

    .line 76
    new-instance v4, Ljava/lang/String;

    sget-object v5, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v4, v1, v5}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_37

    return-object v0

    .line 77
    :cond_37
    new-instance v1, Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    invoke-direct {v1, p1}, Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;-><init>(Ljavax/crypto/spec/SecretKeySpec;)V

    iget-object v3, v1, Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;->notes:Ljava/util/ArrayList;

    .line 78
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :cond_44
    :goto_44
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    if-eqz v4, :cond_5a

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/Store$PrivateNote;

    .line 79
    invoke-static {v4, p1}, Lcom/etherealnymph/courseflow/PrivateVault;->decrypt(Lcom/etherealnymph/courseflow/Store$PrivateNote;Ljavax/crypto/spec/SecretKeySpec;)Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    move-result-object v4

    if-eqz v4, :cond_44

    .line 80
    invoke-virtual {v3, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_44

    .line 82
    :cond_5a
    new-instance p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda1;

    invoke-direct {p0, v2}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-virtual {v3, p0}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V
    :try_end_62
    .catch Ljava/lang/Exception; {:try_start_6 .. :try_end_62} :catch_63

    return-object v1

    :catch_63
    :cond_63
    :goto_63
    return-object v0
.end method
