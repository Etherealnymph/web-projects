.class public final synthetic Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda4;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/TimetableSheets$SessionCallback;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/courseflow/Store$Course;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Store$Vault;

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$3:Ljava/lang/Runnable;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/Runnable;)V
    .registers 5

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda4;->f$0:Lcom/etherealnymph/courseflow/Store$Course;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda4;->f$1:Lcom/etherealnymph/courseflow/Store$Vault;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda4;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda4;->f$3:Ljava/lang/Runnable;

    return-void
.end method


# virtual methods
.method public final onSession(Lcom/etherealnymph/courseflow/Store$Session;)V
    .registers 5

    iget-object v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda4;->f$0:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda4;->f$1:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda4;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda4;->f$3:Ljava/lang/Runnable;

    invoke-static {v0, v1, v2, p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->$r8$lambda$DsfkH1pW4INp-HoQTfl7jgM-zZU(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/Runnable;Lcom/etherealnymph/courseflow/Store$Session;)V

    return-void
.end method
