BEGIN;

CREATE OR REPLACE FUNCTION people.atualizar_data()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.atualizado_em := NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_pessoas_atualizado_em
BEFORE UPDATE ON people.pessoas
FOR EACH ROW
EXECUTE FUNCTION people.atualizar_data();

CREATE OR REPLACE FUNCTION medical.atualizar_data()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.atualizado_em := NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_medicamentos_atualizado_em
BEFORE UPDATE ON medical.medicamentos
FOR EACH ROW
EXECUTE FUNCTION medical.atualizar_data();

CREATE OR REPLACE FUNCTION medical.atualizar_atendimento()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.atualizado_em := NOW();
    NEW.versao := OLD.versao + 1;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_atendimentos_atualizacao
BEFORE UPDATE ON medical.atendimentos
FOR EACH ROW
EXECUTE FUNCTION medical.atualizar_atendimento();

CREATE OR REPLACE FUNCTION people.registrar_evento()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    registro JSONB;
    registro_id UUID;
BEGIN
    PERFORM pg_advisory_xact_lock(4815206, 1);

    IF TG_OP = 'DELETE' THEN
        registro := jsonb_build_object('id', OLD.id);
        registro_id := OLD.id;
    ELSE
        registro := to_jsonb(NEW);
        registro_id := NEW.id;
    END IF;

    INSERT INTO people.eventos_sincronizacao (
        entidade,
        entidade_id,
        operacao,
        dados
    )
    VALUES (
        TG_TABLE_NAME,
        registro_id,
        TG_OP,
        registro
    );

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_pessoas_sincronizacao
AFTER INSERT OR UPDATE OR DELETE ON people.pessoas
FOR EACH ROW
EXECUTE FUNCTION people.registrar_evento();

CREATE OR REPLACE FUNCTION medical.registrar_evento()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    registro JSONB;
    registro_id UUID;
BEGIN
    PERFORM pg_advisory_xact_lock(4815206, 2);

    IF TG_OP = 'DELETE' THEN
        registro := jsonb_build_object('id', OLD.id);
        registro_id := OLD.id;
    ELSE
        registro := to_jsonb(NEW);
        registro_id := NEW.id;
    END IF;

    INSERT INTO medical.eventos_sincronizacao (
        entidade,
        entidade_id,
        operacao,
        dados
    )
    VALUES (
        TG_TABLE_NAME,
        registro_id,
        TG_OP,
        registro
    );

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prontuarios_sync
AFTER INSERT OR UPDATE OR DELETE
ON medical.prontuarios
FOR EACH ROW
EXECUTE FUNCTION medical.registrar_evento();


CREATE TRIGGER trg_atendimentos_sync
AFTER INSERT OR UPDATE OR DELETE
ON medical.atendimentos
FOR EACH ROW
EXECUTE FUNCTION medical.registrar_evento();


CREATE TRIGGER trg_medicamentos_sync
AFTER INSERT OR UPDATE OR DELETE
ON medical.medicamentos
FOR EACH ROW
EXECUTE FUNCTION medical.registrar_evento();


CREATE TRIGGER trg_medicamentos_administrados_sync
AFTER INSERT OR UPDATE OR DELETE
ON medical.medicamentos_administrados
FOR EACH ROW
EXECUTE FUNCTION medical.registrar_evento();


CREATE TRIGGER trg_procedimentos_sync
AFTER INSERT OR UPDATE OR DELETE
ON medical.procedimentos
FOR EACH ROW
EXECUTE FUNCTION medical.registrar_evento();


CREATE TRIGGER trg_correcoes_sync
AFTER INSERT
ON medical.correcoes
FOR EACH ROW
EXECUTE FUNCTION medical.registrar_evento();

COMMIT;